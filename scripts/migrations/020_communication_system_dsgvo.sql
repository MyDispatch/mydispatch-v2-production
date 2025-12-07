-- ============================================================================
-- MYDISPATCH KOMMUNIKATIONSSYSTEM - Datenbank-Migration
--
-- Erstellt:
-- - chat_consents: DSGVO-Zustimmungen für Kunde-Fahrer-Kommunikation
-- - Erweitert conversations für Zeitfenster
-- - Indexes für Performance
-- ============================================================================

-- 1. Chat Consents Tabelle für DSGVO
-- ============================================================================
CREATE TABLE IF NOT EXISTS chat_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type TEXT NOT NULL CHECK (user_type IN ('driver', 'dispatcher', 'customer')),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  consent_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  consent_text TEXT NOT NULL,
  ip_address INET,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Unique constraint für User + Booking
  CONSTRAINT unique_user_booking_consent UNIQUE (user_id, booking_id)
);

-- 2. Indexes für chat_consents
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_chat_consents_user_id ON chat_consents(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_consents_booking_id ON chat_consents(booking_id);
CREATE INDEX IF NOT EXISTS idx_chat_consents_expires_at ON chat_consents(expires_at);
CREATE INDEX IF NOT EXISTS idx_chat_consents_active ON chat_consents(user_id, booking_id)
  WHERE consent_given = true AND expires_at > now();

-- 3. Trigger für updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION update_chat_consents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS chat_consents_updated_at ON chat_consents;
CREATE TRIGGER chat_consents_updated_at
  BEFORE UPDATE ON chat_consents
  FOR EACH ROW
  EXECUTE FUNCTION update_chat_consents_updated_at();

-- 4. RLS Policies für chat_consents
-- ============================================================================
ALTER TABLE chat_consents ENABLE ROW LEVEL SECURITY;

-- User kann eigene Consents sehen
CREATE POLICY "Users can view own consents"
  ON chat_consents FOR SELECT
  USING (auth.uid() = user_id);

-- User kann eigene Consents erstellen
CREATE POLICY "Users can create own consents"
  ON chat_consents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User kann eigene Consents aktualisieren
CREATE POLICY "Users can update own consents"
  ON chat_consents FOR UPDATE
  USING (auth.uid() = user_id);

-- 5. Erweitere conversations Tabelle
-- ============================================================================
DO $$
BEGIN
  -- Conversation Type Spalte
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conversations' AND column_name = 'conversation_type'
  ) THEN
    ALTER TABLE conversations ADD COLUMN conversation_type TEXT
      CHECK (conversation_type IN ('driver_dispatcher', 'driver_customer', 'dispatcher_customer'));
  END IF;

  -- Last Message At Spalte
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conversations' AND column_name = 'last_message_at'
  ) THEN
    ALTER TABLE conversations ADD COLUMN last_message_at TIMESTAMPTZ;
  END IF;

  -- Chat Window Expires At (für Kunde-Fahrer Chats)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'conversations' AND column_name = 'chat_window_expires_at'
  ) THEN
    ALTER TABLE conversations ADD COLUMN chat_window_expires_at TIMESTAMPTZ;
  END IF;
END $$;

-- 6. Indexes für conversations
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_conversations_type ON conversations(conversation_type);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_window_expires ON conversations(chat_window_expires_at)
  WHERE chat_window_expires_at IS NOT NULL;

-- 7. Funktion: Conversation Type automatisch setzen
-- ============================================================================
CREATE OR REPLACE FUNCTION set_conversation_type()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.participant_1_type = 'driver' AND NEW.participant_2_type = 'dispatcher' THEN
    NEW.conversation_type = 'driver_dispatcher';
  ELSIF NEW.participant_1_type = 'dispatcher' AND NEW.participant_2_type = 'driver' THEN
    NEW.conversation_type = 'driver_dispatcher';
  ELSIF NEW.participant_1_type = 'driver' AND NEW.participant_2_type = 'customer' THEN
    NEW.conversation_type = 'driver_customer';
  ELSIF NEW.participant_1_type = 'customer' AND NEW.participant_2_type = 'driver' THEN
    NEW.conversation_type = 'driver_customer';
  ELSE
    NEW.conversation_type = 'dispatcher_customer';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_conversation_type_trigger ON conversations;
CREATE TRIGGER set_conversation_type_trigger
  BEFORE INSERT ON conversations
  FOR EACH ROW
  EXECUTE FUNCTION set_conversation_type();

-- 8. Funktion: Last Message At aktualisieren
-- ============================================================================
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.conversation_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_conversation_last_message_trigger ON chat_messages;
CREATE TRIGGER update_conversation_last_message_trigger
  AFTER INSERT ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_last_message();

-- 9. Funktion: Cleanup abgelaufener Consents (für Cron Job)
-- ============================================================================
CREATE OR REPLACE FUNCTION cleanup_expired_consents()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM chat_consents
  WHERE expires_at < now() - interval '90 days';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. Kommentare für Dokumentation
-- ============================================================================
COMMENT ON TABLE chat_consents IS 'DSGVO-konforme Zustimmungen für Kunde-Fahrer-Kommunikation';
COMMENT ON COLUMN chat_consents.consent_text IS 'Der vollständige Text der Einwilligung für Dokumentation';
COMMENT ON COLUMN chat_consents.expires_at IS 'Automatischer Ablauf nach 24 Stunden';
COMMENT ON COLUMN chat_consents.revoked_at IS 'Zeitpunkt des Widerrufs (falls widerrufen)';

-- Fertig
-- ============================================================================
