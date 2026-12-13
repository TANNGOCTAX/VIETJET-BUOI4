/**
 * SQLite schema definition matching database/schema.sql.
 */
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS airlines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT,
  logo_url TEXT,
  description TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS airports (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  iata_code TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS flights (
  id TEXT PRIMARY KEY,
  airline_id TEXT NOT NULL,
  flight_number TEXT NOT NULL,
  origin_airport_id TEXT NOT NULL,
  destination_airport_id TEXT NOT NULL,
  departure_datetime TEXT NOT NULL,
  arrival_datetime TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  stops INTEGER NOT NULL DEFAULT 0,
  route_type TEXT NOT NULL DEFAULT 'direct',
  aircraft_model TEXT,
  trip_type TEXT NOT NULL DEFAULT 'one-way',
  is_demo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (airline_id) REFERENCES airlines(id),
  FOREIGN KEY (origin_airport_id) REFERENCES airports(id),
  FOREIGN KEY (destination_airport_id) REFERENCES airports(id)
);

CREATE TABLE IF NOT EXISTS flight_fares (
  id TEXT PRIMARY KEY,
  flight_id TEXT NOT NULL,
  cabin_class TEXT NOT NULL,
  price_vnd INTEGER NOT NULL,
  baggage_allowance TEXT,
  cabin_baggage TEXT,
  meal_included INTEGER NOT NULL DEFAULT 0,
  change_policy TEXT,
  refund_policy TEXT,
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tour_operators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT
);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY,
  operator_id TEXT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  origin TEXT,
  destination TEXT NOT NULL,
  departure_date TEXT,
  duration_days INTEGER NOT NULL,
  duration_nights INTEGER NOT NULL,
  thumbnail_url TEXT,
  price_vnd INTEGER NOT NULL,
  airline_id TEXT,
  flight_departure_time TEXT,
  flight_duration_minutes INTEGER,
  aircraft_model TEXT,
  services TEXT,
  description TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (operator_id) REFERENCES tour_operators(id),
  FOREIGN KEY (airline_id) REFERENCES airlines(id)
);

CREATE TABLE IF NOT EXISTS tour_itinerary (
  id TEXT PRIMARY KEY,
  tour_id TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  meals TEXT,
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  note TEXT,
  total_vnd INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'not_configured'
);

CREATE TABLE IF NOT EXISTS registration_items (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL,
  item_type TEXT NOT NULL,
  source_item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  item_details TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price_vnd INTEGER NOT NULL,
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);
`;
