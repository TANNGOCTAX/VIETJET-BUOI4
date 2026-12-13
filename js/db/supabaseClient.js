/**
 * Zero-dependency Vanilla JS client for Supabase PostgREST & RPC endpoints.
 * Works with both Supabase's new `sb_publishable_*` keys and legacy JWT `anon` keys.
 */

import { SUPABASE_CONFIG } from '../config/supabaseConfig.js';

function isConfigured() {
  return Boolean(
    SUPABASE_CONFIG.enabled &&
      SUPABASE_CONFIG.url &&
      SUPABASE_CONFIG.publishableKey
  );
}

function buildHeaders(extra = {}) {
  const key = SUPABASE_CONFIG.publishableKey;
  const headers = {
    apikey: key,
    Accept: 'application/json',
    ...extra,
  };

  // Only attach Authorization Bearer header for legacy JWT anon keys (eyJ...).
  // Supabase's new opaque `sb_publishable_*` keys authenticate via the `apikey` header.
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }

  return headers;
}

/**
 * Convert Postgres TIMESTAMPTZ (which PostgREST returns in UTC) into local YYYY-MM-DDTHH:MM:SS
 * so all date filters and HH:MM displays stay consistent in the user's browser timezone.
 */
function normalizeTimestamptzToLocalIso(raw) {
  if (!raw) return '';
  const str = String(raw);
  if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(str)) {
    return str.slice(0, 19);
  }
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${mo}-${da}T${hh}:${mm}:${ss}`;
}

async function supabaseFetch(path, options = {}) {
  if (!isConfigured()) {
    throw new Error('Supabase chưa được cấu hình.');
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(`${SUPABASE_CONFIG.url}${path}`, {
      ...options,
      headers: buildHeaders(options.headers || {}),
      signal: controller.signal,
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    if (!res.ok) {
      const detail =
        (data && (data.message || data.hint || data.error)) || `HTTP ${res.status}`;
      const err = new Error(`Supabase error (${res.status}): ${detail}`);
      err.status = res.status;
      err.payload = data;
      throw err;
    }

    return data;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function isSupabaseConfigured() {
  return isConfigured();
}

export async function supabaseSelect(table, query = 'select=*') {
  return supabaseFetch(`/rest/v1/${table}?${query}`, {
    method: 'GET',
    cache: 'no-store',
  });
}

export async function supabaseRpc(fnName, payload) {
  return supabaseFetch(`/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

/**
 * Load all catalog tables from Supabase in parallel and normalize types
 * to match the application's repository schema.
 */
export async function fetchCatalogFromSupabase() {
  const [
    airlinesRaw,
    airportsRaw,
    flightsRaw,
    flightFaresRaw,
    tourOperatorsRaw,
    toursRaw,
    tourItineraryRaw,
  ] = await Promise.all([
    supabaseSelect('airlines', 'select=id,name,code,logo_url,description,is_active&order=name.asc'),
    supabaseSelect('airports', 'select=id,name,city,country,iata_code&order=city.asc'),
    supabaseSelect(
      'flights',
      'select=id,airline_id,flight_number,origin_airport_id,destination_airport_id,departure_datetime,arrival_datetime,duration_minutes,stops,route_type,aircraft_model,trip_type,is_demo&order=departure_datetime.asc'
    ),
    supabaseSelect(
      'flight_fares',
      'select=id,flight_id,cabin_class,price_vnd,baggage_allowance,cabin_baggage,meal_included,change_policy,refund_policy&order=price_vnd.asc'
    ),
    supabaseSelect('tour_operators', 'select=id,name,logo_url&order=name.asc'),
    supabaseSelect(
      'tours',
      'select=id,operator_id,title,slug,origin,destination,departure_date,duration_days,duration_nights,thumbnail_url,price_vnd,airline_id,flight_departure_time,flight_duration_minutes,aircraft_model,services,description,featured,is_demo&order=featured.desc,price_vnd.asc'
    ),
    supabaseSelect(
      'tour_itinerary',
      'select=id,tour_id,day_number,title,description,meals&order=day_number.asc'
    ),
  ]);

  return {
    airlines: (airlinesRaw || []).map((a) => ({
      ...a,
      is_active: a.is_active ? 1 : 0,
    })),
    airports: airportsRaw || [],
    flights: (flightsRaw || []).map((f) => ({
      ...f,
      departure_datetime: normalizeTimestamptzToLocalIso(f.departure_datetime),
      arrival_datetime: normalizeTimestamptzToLocalIso(f.arrival_datetime),
      duration_minutes: Number(f.duration_minutes) || 0,
      stops: Number(f.stops) || 0,
      is_demo: f.is_demo ? 1 : 0,
    })),
    flight_fares: (flightFaresRaw || []).map((ff) => ({
      ...ff,
      price_vnd: Math.round(Number(ff.price_vnd) || 0),
      meal_included: ff.meal_included ? 1 : 0,
    })),
    tour_operators: tourOperatorsRaw || [],
    tours: (toursRaw || []).map((t) => ({
      ...t,
      departure_date: t.departure_date ? String(t.departure_date).slice(0, 10) : null,
      duration_days: Number(t.duration_days) || 1,
      duration_nights: Number(t.duration_nights) || 0,
      price_vnd: Math.round(Number(t.price_vnd) || 0),
      flight_duration_minutes:
        t.flight_duration_minutes === null || t.flight_duration_minutes === undefined
          ? null
          : Number(t.flight_duration_minutes),
      services: typeof t.services === 'string' ? t.services : JSON.stringify(t.services || []),
      featured: t.featured ? 1 : 0,
      is_demo: t.is_demo ? 1 : 0,
    })),
    tour_itinerary: (tourItineraryRaw || []).map((it) => ({
      ...it,
      day_number: Number(it.day_number) || 1,
    })),
  };
}

/**
 * Submit customer registration & items atomically via the Supabase RPC function.
 */
export async function submitRegistrationToSupabase(record, items) {
  return supabaseRpc('create_registration_with_items', {
    p_id: record.id,
    p_customer_name: record.customer_name,
    p_customer_email: record.customer_email,
    p_customer_phone: record.customer_phone,
    p_note: record.note || '',
    p_email_status: record.email_status || 'not_configured',
    p_items: items.map((item) => ({
      item_type: item.item_type,
      source_item_id: item.source_item_id,
      item_name: item.item_name,
      item_details: item.item_details || '',
      quantity: item.quantity,
      unit_price_vnd: item.unit_price_vnd,
    })),
  });
}
