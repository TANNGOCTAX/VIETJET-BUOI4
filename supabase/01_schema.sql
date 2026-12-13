-- ============================================================================
-- VIETJET (Demo Prototype) — 01_schema.sql
-- PostgreSQL / Supabase Schema
-- Run this file FIRST in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Airlines
CREATE TABLE IF NOT EXISTS public.airlines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  logo_url TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Airports
CREATE TABLE IF NOT EXISTS public.airports (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  iata_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Flights
CREATE TABLE IF NOT EXISTS public.flights (
  id TEXT PRIMARY KEY,
  airline_id TEXT NOT NULL REFERENCES public.airlines(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  flight_number TEXT NOT NULL,
  origin_airport_id TEXT NOT NULL REFERENCES public.airports(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  destination_airport_id TEXT NOT NULL REFERENCES public.airports(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  departure_datetime TIMESTAMPTZ NOT NULL,
  arrival_datetime TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  stops INTEGER NOT NULL DEFAULT 0 CHECK (stops >= 0),
  route_type TEXT NOT NULL DEFAULT 'direct' CHECK (route_type IN ('direct', 'connecting', 'multi-city')),
  aircraft_model TEXT,
  trip_type TEXT NOT NULL DEFAULT 'one-way' CHECK (trip_type IN ('one-way', 'round-trip')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_flights_diff_airports CHECK (origin_airport_id <> destination_airport_id),
  CONSTRAINT chk_flights_arrival_after_dep CHECK (arrival_datetime > departure_datetime)
);

-- 4. Flight Fares (Economy / Business)
CREATE TABLE IF NOT EXISTS public.flight_fares (
  id TEXT PRIMARY KEY,
  flight_id TEXT NOT NULL REFERENCES public.flights(id) ON UPDATE CASCADE ON DELETE CASCADE,
  cabin_class TEXT NOT NULL CHECK (cabin_class IN ('economy', 'business')),
  price_vnd BIGINT NOT NULL CHECK (price_vnd >= 0),
  baggage_allowance TEXT,
  cabin_baggage TEXT,
  meal_included BOOLEAN NOT NULL DEFAULT FALSE,
  change_policy TEXT,
  refund_policy TEXT,
  CONSTRAINT uq_flight_fares_flight_cabin UNIQUE (flight_id, cabin_class)
);

-- 5. Tour Operators
CREATE TABLE IF NOT EXISTS public.tour_operators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tours
CREATE TABLE IF NOT EXISTS public.tours (
  id TEXT PRIMARY KEY,
  operator_id TEXT REFERENCES public.tour_operators(id) ON UPDATE CASCADE ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  origin TEXT,
  destination TEXT NOT NULL,
  departure_date DATE,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  duration_nights INTEGER NOT NULL CHECK (duration_nights >= 0),
  thumbnail_url TEXT,
  price_vnd BIGINT NOT NULL CHECK (price_vnd >= 0),
  airline_id TEXT REFERENCES public.airlines(id) ON UPDATE CASCADE ON DELETE SET NULL,
  flight_departure_time TEXT,
  flight_duration_minutes INTEGER CHECK (flight_duration_minutes IS NULL OR flight_duration_minutes > 0),
  aircraft_model TEXT,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tour Itinerary (day-by-day schedule)
CREATE TABLE IF NOT EXISTS public.tour_itinerary (
  id TEXT PRIMARY KEY,
  tour_id TEXT NOT NULL REFERENCES public.tours(id) ON UPDATE CASCADE ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number > 0),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  meals TEXT,
  CONSTRAINT uq_tour_itinerary_day UNIQUE (tour_id, day_number)
);

-- 8. Registrations (customer demo bookings)
CREATE TABLE IF NOT EXISTS public.registrations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL CHECK (char_length(trim(customer_name)) >= 2),
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  note TEXT DEFAULT '',
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email_status TEXT NOT NULL DEFAULT 'not_configured' CHECK (email_status IN ('not_configured', 'pending', 'sent', 'failed'))
);

-- 9. Registration Items (flights & tours in a registration)
CREATE TABLE IF NOT EXISTS public.registration_items (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES public.registrations(id) ON UPDATE CASCADE ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('flight', 'tour')),
  source_item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  item_details TEXT DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 50),
  unit_price_vnd BIGINT NOT NULL CHECK (unit_price_vnd >= 0)
);

-- ============================================================================
-- Performance Indexes
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_flights_airline ON public.flights(airline_id);
CREATE INDEX IF NOT EXISTS idx_flights_route_date ON public.flights(origin_airport_id, destination_airport_id, departure_datetime);
CREATE INDEX IF NOT EXISTS idx_flights_trip_route ON public.flights(trip_type, route_type);

CREATE INDEX IF NOT EXISTS idx_flight_fares_flight ON public.flight_fares(flight_id);
CREATE INDEX IF NOT EXISTS idx_flight_fares_cabin_price ON public.flight_fares(cabin_class, price_vnd);

CREATE INDEX IF NOT EXISTS idx_tours_featured ON public.tours(featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_tours_destination ON public.tours(destination);
CREATE INDEX IF NOT EXISTS idx_tours_operator ON public.tours(operator_id);
CREATE INDEX IF NOT EXISTS idx_tours_airline ON public.tours(airline_id);
CREATE INDEX IF NOT EXISTS idx_tours_price ON public.tours(price_vnd);

CREATE INDEX IF NOT EXISTS idx_tour_itinerary_tour_day ON public.tour_itinerary(tour_id, day_number);

CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registration_items_reg ON public.registration_items(registration_id);
