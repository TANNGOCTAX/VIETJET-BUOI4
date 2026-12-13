/**
 * IndexedDB persistence layer for SQLite binary database bytes and fallback records.
 * Avoids storing binary databases in localStorage.
 */

const IDB_NAME = 'vietjet_demo_sqlite_store';
const IDB_VERSION = 1;
const STORE_NAME = 'blobs';
const SQLITE_BYTES_KEY = 'sqlite_db_v1';
const SOURCE_FINGERPRINT_KEY = 'sqlite_source_fingerprint_v1';
const FALLBACK_REGS_KEY = 'fallback_registrations_v1';

function openIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB không khả dụng trên trình duyệt này.'));
      return;
    }

    const req = indexedDB.open(IDB_NAME, IDB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Không thể mở IndexedDB.'));
  });
}

async function idbGet(key) {
  try {
    const db = await openIdb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch (err) {
    console.warn('[Persistence] Read skipped:', err.message);
    return null;
  }
}

async function idbPut(key, value) {
  try {
    const db = await openIdb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch (err) {
    console.warn('[Persistence] Write skipped:', err.message);
    return false;
  }
}

export async function loadSqliteBytes() {
  const result = await idbGet(SQLITE_BYTES_KEY);
  if (result instanceof Uint8Array) return result;
  if (result && result.buffer) return new Uint8Array(result.buffer);
  return null;
}

export async function saveSqliteBytes(uint8Array) {
  if (!(uint8Array instanceof Uint8Array)) return false;
  return idbPut(SQLITE_BYTES_KEY, uint8Array);
}

export async function loadSourceFingerprint() {
  const val = await idbGet(SOURCE_FINGERPRINT_KEY);
  return typeof val === 'string' ? val : null;
}

export async function saveSourceFingerprint(fingerprint) {
  if (typeof fingerprint !== 'string') return false;
  return idbPut(SOURCE_FINGERPRINT_KEY, fingerprint);
}

export async function loadFallbackRegistrations() {
  const data = await idbGet(FALLBACK_REGS_KEY);
  return Array.isArray(data) ? data : [];
}

export async function saveFallbackRegistrations(list) {
  return idbPut(FALLBACK_REGS_KEY, Array.isArray(list) ? list : []);
}
