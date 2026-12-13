/**
 * Unified Data Engine initializer:
 * 1. Primary (when configured): Connects to live Supabase PostgreSQL via PostgREST/RPC,
 *    loading fresh catalog data on startup while keeping a local cache of past registrations.
 * 2. Fallback: Uses SQLite WebAssembly (sql.js v1.12.0) backed by ./database/vietjet.db
 *    and IndexedDB persistence if Supabase is unreachable or offline.
 */

import { SCHEMA_SQL } from './schema.js';
import { buildSeedData } from './seed.js';
import {
  loadSqliteBytes,
  saveSqliteBytes,
  loadSourceFingerprint,
  saveSourceFingerprint,
  loadFallbackRegistrations,
  saveFallbackRegistrations,
} from './persistence.js';
import {
  isSupabaseConfigured,
  fetchCatalogFromSupabase,
} from './supabaseClient.js';

const SQLJS_CDN_BASE = 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist';
const SQLJS_SCRIPT_URL = `${SQLJS_CDN_BASE}/sql-wasm.js`;
const INITIAL_DB_URL = './database/vietjet.db';

let sqliteDb = null;
let fallbackStore = null;
let dbMode = 'uninitialized'; // 'supabase' | 'sqlite-wasm' | 'fallback'
let lastConnectionNote = '';
let initPromise = null;

async function fetchInitialDbBytes() {
  try {
    const res = await fetch(`${INITIAL_DB_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return buf.byteLength > 0 ? new Uint8Array(buf) : null;
  } catch {
    return null;
  }
}

function computeBytesFingerprint(bytes) {
  if (!(bytes instanceof Uint8Array)) return '';
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i += 1) {
    h1 ^= bytes[i];
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= bytes[i] + ((i & 0xff) << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${bytes.length}:${(h1 >>> 0).toString(16)}:${(h2 >>> 0).toString(16)}`;
}

function readRowsFromDb(db, sql) {
  try {
    const stmt = db.prepare(sql);
    const rows = [];
    try {
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
    } finally {
      stmt.free();
    }
    return rows;
  } catch {
    return [];
  }
}

function copyRegistrations(sourceDb, targetDb) {
  const regs = readRowsFromDb(sourceDb, 'SELECT * FROM registrations');
  const regItems = readRowsFromDb(sourceDb, 'SELECT * FROM registration_items');
  if (regs.length === 0) return;

  targetDb.run('BEGIN TRANSACTION');
  try {
    insertRows(
      targetDb,
      'registrations',
      ['id', 'customer_name', 'customer_email', 'customer_phone', 'note', 'total_vnd', 'created_at', 'email_status'],
      regs
    );
    if (regItems.length > 0) {
      insertRows(
        targetDb,
        'registration_items',
        ['id', 'registration_id', 'item_type', 'source_item_id', 'item_name', 'item_details', 'quantity', 'unit_price_vnd'],
        regItems
      );
    }
    targetDb.run('COMMIT');
  } catch (err) {
    targetDb.run('ROLLBACK');
    console.warn('[DB] Could not preserve registrations on sync:', err.message);
  }
}

function loadSqlJsScript() {
  return new Promise((resolve, reject) => {
    if (typeof window.initSqlJs === 'function') {
      resolve(window.initSqlJs);
      return;
    }

    const script = document.createElement('script');
    script.src = SQLJS_SCRIPT_URL;
    script.async = true;

    const timer = window.setTimeout(() => {
      reject(new Error('Hết thời gian tải thư viện SQLite WASM.'));
    }, 6000);

    script.onload = () => {
      window.clearTimeout(timer);
      if (typeof window.initSqlJs === 'function') {
        resolve(window.initSqlJs);
      } else {
        reject(new Error('Không tìm thấy initSqlJs sau khi tải script.'));
      }
    };

    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Không thể tải sql-wasm.js từ CDN.'));
    };

    document.head.appendChild(script);
  });
}

function insertRows(db, table, columns, rows) {
  const placeholders = columns.map(() => '?').join(', ');
  const sql = `INSERT OR REPLACE INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;
  const stmt = db.prepare(sql);
  try {
    for (const row of rows) {
      const values = columns.map((col) => (row[col] === undefined ? null : row[col]));
      stmt.run(values);
    }
  } finally {
    stmt.free();
  }
}

function seedSqliteDatabase(db) {
  const seed = buildSeedData();
  db.run('BEGIN TRANSACTION');
  try {
    insertRows(db, 'airlines', ['id', 'name', 'code', 'logo_url', 'description', 'is_active'], seed.airlines);
    insertRows(db, 'airports', ['id', 'name', 'city', 'country', 'iata_code'], seed.airports);
    insertRows(
      db,
      'flights',
      [
        'id',
        'airline_id',
        'flight_number',
        'origin_airport_id',
        'destination_airport_id',
        'departure_datetime',
        'arrival_datetime',
        'duration_minutes',
        'stops',
        'route_type',
        'aircraft_model',
        'trip_type',
        'is_demo',
      ],
      seed.flights
    );
    insertRows(
      db,
      'flight_fares',
      [
        'id',
        'flight_id',
        'cabin_class',
        'price_vnd',
        'baggage_allowance',
        'cabin_baggage',
        'meal_included',
        'change_policy',
        'refund_policy',
      ],
      seed.flight_fares
    );
    insertRows(db, 'tour_operators', ['id', 'name', 'logo_url'], seed.tour_operators);
    insertRows(
      db,
      'tours',
      [
        'id',
        'operator_id',
        'title',
        'slug',
        'origin',
        'destination',
        'departure_date',
        'duration_days',
        'duration_nights',
        'thumbnail_url',
        'price_vnd',
        'airline_id',
        'flight_departure_time',
        'flight_duration_minutes',
        'aircraft_model',
        'services',
        'description',
        'featured',
        'is_demo',
      ],
      seed.tours
    );
    insertRows(
      db,
      'tour_itinerary',
      ['id', 'tour_id', 'day_number', 'title', 'description', 'meals'],
      seed.tour_itinerary
    );
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

function hasSeededContent(db) {
  try {
    const res = db.exec('SELECT COUNT(*) AS cnt FROM flights');
    const count = res?.[0]?.values?.[0]?.[0] ?? 0;
    return Number(count) >= 1;
  } catch {
    return false;
  }
}

export async function initDatabase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // 1. Try live Supabase connection first
    if (isSupabaseConfigured()) {
      try {
        const catalog = await fetchCatalogFromSupabase();
        const savedRegs = await loadFallbackRegistrations();
        fallbackStore = {
          ...catalog,
          registrations: savedRegs,
        };
        dbMode = 'supabase';
        lastConnectionNote = 'Đã kết nối trực tiếp Supabase PostgreSQL.';
        console.info(
          `[DB] Connected to Supabase (${catalog.flights.length} flights, ${catalog.tours.length} tours).`
        );
        return { mode: dbMode };
      } catch (err) {
        lastConnectionNote = err.message;
        console.warn('[DB] Supabase unavailable, falling back to local SQLite:', err.message);
      }
    }

    // 2. Fallback to SQLite WASM + IndexedDB
    try {
      const initSqlJs = await loadSqlJsScript();
      const SQL = await initSqlJs({
        locateFile: (file) => `${SQLJS_CDN_BASE}/${file}`,
      });

      const [savedBytes, savedFingerprint, initialBytes] = await Promise.all([
        loadSqliteBytes(),
        loadSourceFingerprint(),
        fetchInitialDbBytes(),
      ]);

      const sourceFingerprint = initialBytes ? computeBytesFingerprint(initialBytes) : null;
      const sourceFileChanged = Boolean(initialBytes && sourceFingerprint !== savedFingerprint);

      if (sourceFileChanged) {
        const nextDb = new SQL.Database(initialBytes);
        nextDb.run(SCHEMA_SQL);
        if (savedBytes && savedBytes.byteLength > 0) {
          const prevDb = new SQL.Database(savedBytes);
          try {
            copyRegistrations(prevDb, nextDb);
          } finally {
            prevDb.close();
          }
        }
        if (!hasSeededContent(nextDb)) {
          seedSqliteDatabase(nextDb);
        }
        sqliteDb = nextDb;
        await persistDatabase();
        await saveSourceFingerprint(sourceFingerprint);
      } else if (savedBytes && savedBytes.byteLength > 0) {
        sqliteDb = new SQL.Database(savedBytes);
        sqliteDb.run(SCHEMA_SQL);
        if (!hasSeededContent(sqliteDb)) {
          seedSqliteDatabase(sqliteDb);
          await persistDatabase();
        }
      } else {
        sqliteDb = new SQL.Database();
        sqliteDb.run(SCHEMA_SQL);
        seedSqliteDatabase(sqliteDb);
        await persistDatabase();
      }

      dbMode = 'sqlite-wasm';
      return { mode: dbMode, reason: lastConnectionNote };
    } catch (err) {
      console.warn('[DB] SQLite WASM unavailable, switching to local fallback store:', err.message);
      const seed = buildSeedData();
      const savedRegs = await loadFallbackRegistrations();
      fallbackStore = {
        ...seed,
        registrations: savedRegs,
      };
      dbMode = 'fallback';
      return { mode: dbMode, reason: err.message };
    }
  })();

  return initPromise;
}

export function getDatabaseMode() {
  return dbMode;
}

export function getDatabaseNote() {
  return lastConnectionNote;
}

export function isSupabaseActive() {
  return dbMode === 'supabase' && fallbackStore !== null;
}

export function isSqliteActive() {
  return dbMode === 'sqlite-wasm' && sqliteDb !== null;
}

export function getFallbackStore() {
  return fallbackStore;
}

export function queryAll(sql, params = []) {
  if (!sqliteDb) {
    throw new Error('SQLite database chưa được khởi tạo.');
  }
  const stmt = sqliteDb.prepare(sql);
  const rows = [];
  try {
    if (params.length > 0) {
      stmt.bind(params);
    }
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
  } finally {
    stmt.free();
  }
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function executeSql(sql, params = []) {
  if (!sqliteDb) {
    throw new Error('SQLite database chưa được khởi tạo.');
  }
  const stmt = sqliteDb.prepare(sql);
  try {
    stmt.run(params);
  } finally {
    stmt.free();
  }
}

export async function persistDatabase() {
  if (dbMode === 'sqlite-wasm' && sqliteDb) {
    const bytes = sqliteDb.export();
    return saveSqliteBytes(bytes);
  }
  if ((dbMode === 'supabase' || dbMode === 'fallback') && fallbackStore) {
    return saveFallbackRegistrations(fallbackStore.registrations);
  }
  return false;
}
