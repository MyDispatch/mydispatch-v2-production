-- ============================================================================
-- MYDISPATCH GPS & REALTIME SYSTEM - Datenbank-Migration
--
-- Erstellt:
-- - driver_locations: Echtzeit-Positionen
-- - call_logs: Video-Anruf-Protokolle
-- - RPC Funktionen für GPS Updates
-- ============================================================================

-- 1. Driver Locations Tabelle
-- ============================================================================
CREATE TABLE IF NOT EXISTS driver_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  accuracy DOUBLE PRECISION,
  speed DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  altitude DOUBLE PRECISION,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'idle', 'offline')),
  battery_level INTEGER,
  is_charging BOOLEAN DEFAULT false,
  last_update TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Unique constraint pro Fahrer
  CONSTRAINT unique_driver_location UNIQUE (driver_id)
);

-- 2. Indexes für driver_locations
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_driver_locations_company ON driver_locations(company_id);
CREATE INDEX IF NOT EXISTS idx_driver_locations_driver ON driver_locations(driver_id);
CREATE INDEX IF NOT EXISTS idx_driver_locations_vehicle ON driver_locations(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_driver_locations_status ON driver_locations(status);
CREATE INDEX IF NOT EXISTS idx_driver_locations_last_update ON driver_locations(last_update DESC);
-- Geo-Index für Nearby-Queries
CREATE INDEX IF NOT EXISTS idx_driver_locations_geo ON driver_locations USING gist (
  ST_SetSRID(ST_MakePoint(lng, lat), 4326)
);

-- 3. Location History (für Nachverfolgung)
-- ============================================================================
CREATE TABLE IF NOT EXISTS driver_location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  accuracy DOUBLE PRECISION,
  speed DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_location_history_driver ON driver_location_history(driver_id);
CREATE INDEX IF NOT EXISTS idx_location_history_booking ON driver_location_history(booking_id);
CREATE INDEX IF NOT EXISTS idx_location_history_recorded ON driver_location_history(recorded_at DESC);

-- 4. RPC Funktion: Driver Location Update
-- ============================================================================
CREATE OR REPLACE FUNCTION update_driver_location(
  p_driver_id UUID,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_accuracy DOUBLE PRECISION DEFAULT NULL,
  p_speed DOUBLE PRECISION DEFAULT NULL,
  p_heading DOUBLE PRECISION DEFAULT NULL,
  p_battery_level INTEGER DEFAULT NULL,
  p_is_charging BOOLEAN DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_company_id UUID;
  v_vehicle_id UUID;
BEGIN
  -- Company ID und Vehicle ID vom Fahrer holen
  SELECT company_id, current_vehicle_id INTO v_company_id, v_vehicle_id
  FROM drivers WHERE id = p_driver_id;

  IF v_company_id IS NULL THEN
    RAISE EXCEPTION 'Driver not found';
  END IF;

  -- Upsert in driver_locations
  INSERT INTO driver_locations (
    company_id, driver_id, vehicle_id,
    lat, lng, accuracy, speed, heading,
    battery_level, is_charging, status, last_update
  ) VALUES (
    v_company_id, p_driver_id, v_vehicle_id,
    p_lat, p_lng, p_accuracy, p_speed, p_heading,
    p_battery_level, p_is_charging, 'active', now()
  )
  ON CONFLICT (driver_id) DO UPDATE SET
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    accuracy = COALESCE(EXCLUDED.accuracy, driver_locations.accuracy),
    speed = COALESCE(EXCLUDED.speed, driver_locations.speed),
    heading = COALESCE(EXCLUDED.heading, driver_locations.heading),
    battery_level = COALESCE(EXCLUDED.battery_level, driver_locations.battery_level),
    is_charging = COALESCE(EXCLUDED.is_charging, driver_locations.is_charging),
    vehicle_id = COALESCE(EXCLUDED.vehicle_id, driver_locations.vehicle_id),
    status = 'active',
    last_update = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. RPC Funktion: Fahrer in der Nähe finden
-- ============================================================================
CREATE OR REPLACE FUNCTION find_nearby_drivers(
  p_company_id UUID,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION DEFAULT 10,
  p_status TEXT DEFAULT 'active'
)
RETURNS TABLE (
  driver_id UUID,
  driver_name TEXT,
  vehicle_id UUID,
  vehicle_plate TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  distance_km DOUBLE PRECISION,
  status TEXT,
  last_update TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    dl.driver_id,
    CONCAT(d.first_name, ' ', d.last_name)::TEXT as driver_name,
    dl.vehicle_id,
    v.license_plate::TEXT as vehicle_plate,
    dl.lat,
    dl.lng,
    (ST_Distance(
      ST_SetSRID(ST_MakePoint(dl.lng, dl.lat), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography
    ) / 1000)::DOUBLE PRECISION as distance_km,
    dl.status,
    dl.last_update
  FROM driver_locations dl
  JOIN drivers d ON d.id = dl.driver_id
  LEFT JOIN vehicles v ON v.id = dl.vehicle_id
  WHERE dl.company_id = p_company_id
    AND dl.status = p_status
    AND dl.last_update > now() - interval '10 minutes'
    AND ST_DWithin(
      ST_SetSRID(ST_MakePoint(dl.lng, dl.lat), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
      p_radius_km * 1000
    )
  ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Video Call Logs
-- ============================================================================
CREATE TABLE IF NOT EXISTS call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  caller_id UUID NOT NULL,
  caller_type TEXT NOT NULL CHECK (caller_type IN ('driver', 'dispatcher', 'customer')),
  caller_name TEXT,
  callee_id UUID NOT NULL,
  callee_type TEXT NOT NULL CHECK (callee_type IN ('driver', 'dispatcher', 'customer')),
  callee_name TEXT,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  call_type TEXT NOT NULL DEFAULT 'video' CHECK (call_type IN ('audio', 'video')),
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'ringing', 'connected', 'ended', 'missed', 'rejected')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  connected_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  end_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_call_logs_company ON call_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_call_logs_caller ON call_logs(caller_id);
CREATE INDEX IF NOT EXISTS idx_call_logs_callee ON call_logs(callee_id);
CREATE INDEX IF NOT EXISTS idx_call_logs_booking ON call_logs(booking_id);
CREATE INDEX IF NOT EXISTS idx_call_logs_started ON call_logs(started_at DESC);

-- 7. RLS Policies
-- ============================================================================
ALTER TABLE driver_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_logs ENABLE ROW LEVEL SECURITY;

-- Driver Locations
CREATE POLICY "Company members can view driver locations"
  ON driver_locations FOR SELECT
  USING (company_id IN (
    SELECT company_id FROM users WHERE id = auth.uid()
  ));

CREATE POLICY "Drivers can update own location"
  ON driver_locations FOR ALL
  USING (driver_id IN (
    SELECT id FROM drivers WHERE user_id = auth.uid()
  ));

-- Location History
CREATE POLICY "Company members can view location history"
  ON driver_location_history FOR SELECT
  USING (company_id IN (
    SELECT company_id FROM users WHERE id = auth.uid()
  ));

-- Call Logs
CREATE POLICY "Users can view own calls"
  ON call_logs FOR SELECT
  USING (
    caller_id = auth.uid() OR
    callee_id = auth.uid() OR
    company_id IN (SELECT company_id FROM users WHERE id = auth.uid())
  );

CREATE POLICY "Users can create calls"
  ON call_logs FOR INSERT
  WITH CHECK (caller_id = auth.uid());

-- 8. Auto-Cleanup für alte Positionen (Trigger)
-- ============================================================================
CREATE OR REPLACE FUNCTION cleanup_old_locations()
RETURNS TRIGGER AS $$
BEGIN
  -- Lösche Positionen älter als 24 Stunden
  DELETE FROM driver_location_history
  WHERE recorded_at < now() - interval '24 hours';

  -- Setze inaktive Fahrer auf offline
  UPDATE driver_locations
  SET status = 'offline'
  WHERE last_update < now() - interval '10 minutes'
    AND status != 'offline';

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger alle 5 Minuten (via pg_cron oder externe Aufruf)
-- Manueller Aufruf: SELECT cleanup_old_locations();

-- 9. Kommentare
-- ============================================================================
COMMENT ON TABLE driver_locations IS 'Aktuelle GPS-Positionen aller Fahrer';
COMMENT ON TABLE driver_location_history IS 'Historische GPS-Daten für Buchungsnachverfolgung';
COMMENT ON TABLE call_logs IS 'Protokoll aller Video-/Audio-Anrufe';
COMMENT ON FUNCTION update_driver_location IS 'Aktualisiert oder erstellt Fahrer-Position';
COMMENT ON FUNCTION find_nearby_drivers IS 'Findet verfügbare Fahrer im Umkreis';
