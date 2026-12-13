-- ============================================================================
-- VIETJET (Demo Prototype) — 02_rls_policies.sql
-- Grants, Row Level Security (RLS) Policies & Safe Registration RPC Function
-- Run this file SECOND in Supabase Dashboard -> SQL Editor.
-- Safe to re-run at any time.
-- ============================================================================

-- 0. Explicit schema & table privileges required for PostgREST (anon / authenticated)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.airlines,
  public.airports,
  public.flights,
  public.flight_fares,
  public.tour_operators,
  public.tours,
  public.tour_itinerary
TO anon, authenticated;

GRANT INSERT ON
  public.registrations,
  public.registration_items
TO anon, authenticated;

-- Enable RLS on all tables
ALTER TABLE public.airlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flight_fares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_operators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_itinerary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_items ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. Public Read-Only Policies for Catalog Tables (anon & authenticated)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read airlines" ON public.airlines;
CREATE POLICY "Public read airlines"
  ON public.airlines FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Public read airports" ON public.airports;
CREATE POLICY "Public read airports"
  ON public.airports FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read flights" ON public.flights;
CREATE POLICY "Public read flights"
  ON public.flights FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read flight_fares" ON public.flight_fares;
CREATE POLICY "Public read flight_fares"
  ON public.flight_fares FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read tour_operators" ON public.tour_operators;
CREATE POLICY "Public read tour_operators"
  ON public.tour_operators FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read tours" ON public.tours;
CREATE POLICY "Public read tours"
  ON public.tours FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Public read tour_itinerary" ON public.tour_itinerary;
CREATE POLICY "Public read tour_itinerary"
  ON public.tour_itinerary FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- ----------------------------------------------------------------------------
-- 2. Registration Tables — Protect Customer PII
--    No public SELECT/UPDATE/DELETE so guests cannot read other users' data.
--    Only INSERT is permitted via RPC (recommended) or direct insert.
--    Admin/backend with service_role bypasses RLS to view all registrations.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Allow guest insert registrations" ON public.registrations;
CREATE POLICY "Allow guest insert registrations"
  ON public.registrations FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Allow guest insert registration_items" ON public.registration_items;
CREATE POLICY "Allow guest insert registration_items"
  ON public.registration_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- ----------------------------------------------------------------------------
-- 3. Atomic RPC Function: create_registration_with_items
--    Recalculates total_vnd server-side and writes registration + items
--    in a single transaction without exposing public SELECT on registrations.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_registration_with_items(
  p_id TEXT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_note TEXT DEFAULT '',
  p_items JSONB DEFAULT '[]'::jsonb,
  p_email_status TEXT DEFAULT 'not_configured'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total BIGINT := 0;
  v_item JSONB;
  v_idx INTEGER := 0;
  v_qty INTEGER;
  v_unit_price BIGINT;
  v_created_at TIMESTAMPTZ := NOW();
BEGIN
  IF p_id IS NULL OR trim(p_id) = '' THEN
    RAISE EXCEPTION 'Registration ID is required';
  END IF;

  IF p_customer_name IS NULL OR char_length(trim(p_customer_name)) < 2 THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'At least one cart item is required';
  END IF;

  -- Compute integer VND total on the server from submitted items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::INTEGER, 1));
    v_unit_price := GREATEST(0, COALESCE((v_item->>'unit_price_vnd')::BIGINT, 0));
    v_total := v_total + (v_qty * v_unit_price);
  END LOOP;

  INSERT INTO public.registrations (
    id, customer_name, customer_email, customer_phone, note, total_vnd, created_at, email_status
  )
  VALUES (
    trim(p_id),
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    COALESCE(trim(p_note), ''),
    v_total,
    v_created_at,
    COALESCE(p_email_status, 'not_configured')
  );

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_idx := v_idx + 1;
    v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::INTEGER, 1));
    v_unit_price := GREATEST(0, COALESCE((v_item->>'unit_price_vnd')::BIGINT, 0));

    INSERT INTO public.registration_items (
      id,
      registration_id,
      item_type,
      source_item_id,
      item_name,
      item_details,
      quantity,
      unit_price_vnd
    )
    VALUES (
      trim(p_id) || '-ITEM-' || v_idx::TEXT,
      trim(p_id),
      v_item->>'item_type',
      v_item->>'source_item_id',
      v_item->>'item_name',
      COALESCE(v_item->>'item_details', ''),
      v_qty,
      v_unit_price
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', trim(p_id),
    'total_vnd', v_total,
    'created_at', v_created_at,
    'email_status', COALESCE(p_email_status, 'not_configured')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_registration_with_items(TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT)
  TO anon, authenticated;
