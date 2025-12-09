-- ==========================================
-- NeXifyAI Master IQ - Datenbankschema
-- ==========================================
-- Supabase-Projekt: twkdrljfjkbypyhdnhyw
-- Erstellt: 09.12.2025
--
-- Dieses Schema definiert die Kernstrukturen für den
-- NeXifyAI Master-Orchestrator, der alle AI-Agenten
-- und Systeme überwacht und koordiniert.
-- ==========================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgvector";

-- ==========================================
-- 1. Master Tasks - Auftragsmanagement
-- ==========================================
CREATE TABLE IF NOT EXISTS master_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'review', 'completed', 'failed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  category TEXT NOT NULL DEFAULT 'general',

  -- Agent-Zuweisungen
  assigned_agent UUID REFERENCES master_agents(id) ON DELETE SET NULL,
  assigned_agents UUID[] DEFAULT '{}',

  -- Hierarchie
  parent_task_id UUID REFERENCES master_tasks(id) ON DELETE CASCADE,

  -- Timing
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  deadline TIMESTAMPTZ,

  -- Ergebnisse
  result JSONB,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,

  -- Metadaten
  metadata JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',

  -- Quelle
  source TEXT DEFAULT 'manual', -- 'manual', 'iq_system', 'scheduled', 'webhook'
  source_reference TEXT
);

-- ==========================================
-- 2. Master Agents - AI-Agenten-Registry
-- ==========================================
CREATE TABLE IF NOT EXISTS master_agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('worker', 'specialist', 'reviewer', 'orchestrator', 'monitor')),
  description TEXT,

  -- Fähigkeiten
  capabilities TEXT[] NOT NULL DEFAULT '{}',
  specializations JSONB DEFAULT '{}',

  -- Status
  status TEXT NOT NULL DEFAULT 'offline' CHECK (status IN ('idle', 'busy', 'offline', 'error', 'maintenance')),
  current_task_id UUID REFERENCES master_tasks(id) ON DELETE SET NULL,

  -- Metriken
  metrics JSONB DEFAULT '{
    "tasks_completed": 0,
    "tasks_failed": 0,
    "success_rate": 0,
    "avg_completion_time": 0,
    "total_tokens_used": 0
  }',

  -- Konfiguration
  config JSONB DEFAULT '{}',
  model TEXT DEFAULT 'gpt-4o',
  max_concurrent_tasks INTEGER DEFAULT 1,

  -- Timing
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  last_error_at TIMESTAMPTZ,

  -- Verbindung
  endpoint_url TEXT,
  api_key_ref TEXT -- Reference to secrets manager
);

-- ==========================================
-- 3. Workflows - Ablauf-Definitionen
-- ==========================================
CREATE TABLE IF NOT EXISTS master_workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,

  -- Definition
  steps JSONB NOT NULL DEFAULT '[]',
  triggers JSONB DEFAULT '[]', -- Automatische Auslöser

  -- Status
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  version INTEGER DEFAULT 1,

  -- Timing
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_executed_at TIMESTAMPTZ,

  -- Metriken
  execution_count INTEGER DEFAULT 0,
  avg_execution_time INTEGER, -- in Sekunden
  success_rate NUMERIC(5,2) DEFAULT 0
);

-- ==========================================
-- 4. Workflow Executions - Ablauf-Ausführungen
-- ==========================================
CREATE TABLE IF NOT EXISTS workflow_executions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID NOT NULL REFERENCES master_workflows(id) ON DELETE CASCADE,

  -- Status
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'paused', 'completed', 'failed', 'cancelled')),
  current_step INTEGER DEFAULT 0,

  -- Daten
  input_data JSONB DEFAULT '{}',
  output_data JSONB DEFAULT '{}',
  step_results JSONB DEFAULT '[]',

  -- Timing
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,

  -- Fehler
  error_message TEXT,
  error_step INTEGER
);

-- ==========================================
-- 5. System Metrics - Überwachungsdaten
-- ==========================================
CREATE TABLE IF NOT EXISTS system_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Task-Metriken
  active_tasks INTEGER DEFAULT 0,
  pending_queue INTEGER DEFAULT 0,
  completed_today INTEGER DEFAULT 0,
  failed_today INTEGER DEFAULT 0,

  -- Agent-Metriken
  active_agents INTEGER DEFAULT 0,
  total_agents INTEGER DEFAULT 0,
  agents_utilization NUMERIC(5,2) DEFAULT 0,

  -- Performance
  avg_response_time INTEGER, -- in ms
  success_rate_24h NUMERIC(5,2) DEFAULT 0,
  error_count_24h INTEGER DEFAULT 0,

  -- Ressourcen
  tokens_used_24h INTEGER DEFAULT 0,
  api_calls_24h INTEGER DEFAULT 0,

  -- System
  cpu_usage NUMERIC(5,2),
  memory_usage NUMERIC(5,2),

  -- Detaillierte Metriken
  details JSONB DEFAULT '{}'
);

-- ==========================================
-- 6. Learning Entries - Selbstlernen
-- ==========================================
CREATE TABLE IF NOT EXISTS learning_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Kontext
  task_id UUID REFERENCES master_tasks(id) ON DELETE SET NULL,
  agent_id UUID REFERENCES master_agents(id) ON DELETE SET NULL,

  -- Learning
  pattern TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'failure', 'partial')),
  feedback TEXT,
  improvement TEXT,

  -- Kategorisierung
  category TEXT,
  tags TEXT[] DEFAULT '{}',

  -- Gewichtung
  confidence NUMERIC(3,2) DEFAULT 0.5,
  applied_count INTEGER DEFAULT 0,

  -- Embedding für semantische Suche
  embedding vector(1536)
);

-- ==========================================
-- 7. Event Log - Ereignis-Protokoll
-- ==========================================
CREATE TABLE IF NOT EXISTS event_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Event-Details
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('debug', 'info', 'warning', 'error', 'critical')),
  source TEXT NOT NULL, -- 'agent', 'task', 'workflow', 'system'
  source_id UUID,

  -- Nachricht
  message TEXT NOT NULL,
  details JSONB DEFAULT '{}',

  -- Korrelation
  correlation_id UUID,
  parent_event_id UUID REFERENCES event_log(id) ON DELETE SET NULL
);

-- ==========================================
-- 8. Configuration - Systemkonfiguration
-- ==========================================
CREATE TABLE IF NOT EXISTS system_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

-- Insert default configuration
INSERT INTO system_config (key, value, description) VALUES
  ('master_iq.enabled', 'true', 'Master IQ System aktiviert'),
  ('master_iq.max_concurrent_tasks', '10', 'Maximale parallele Tasks'),
  ('master_iq.auto_assign', 'true', 'Automatische Agent-Zuweisung'),
  ('master_iq.learning_enabled', 'true', 'Selbstlern-System aktiviert'),
  ('master_iq.monitoring_interval', '60', 'Überwachungsintervall in Sekunden'),
  ('notifications.enabled', 'true', 'Benachrichtigungen aktiviert'),
  ('notifications.channels', '["email", "slack"]', 'Aktive Benachrichtigungskanäle')
ON CONFLICT (key) DO NOTHING;

-- ==========================================
-- Indexes für Performance
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_master_tasks_status ON master_tasks(status);
CREATE INDEX IF NOT EXISTS idx_master_tasks_priority ON master_tasks(priority);
CREATE INDEX IF NOT EXISTS idx_master_tasks_assigned_agent ON master_tasks(assigned_agent);
CREATE INDEX IF NOT EXISTS idx_master_tasks_created_at ON master_tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_master_tasks_category ON master_tasks(category);

CREATE INDEX IF NOT EXISTS idx_master_agents_status ON master_agents(status);
CREATE INDEX IF NOT EXISTS idx_master_agents_type ON master_agents(type);
CREATE INDEX IF NOT EXISTS idx_master_agents_capabilities ON master_agents USING GIN(capabilities);

CREATE INDEX IF NOT EXISTS idx_system_metrics_timestamp ON system_metrics(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_event_log_timestamp ON event_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_event_log_event_type ON event_log(event_type);
CREATE INDEX IF NOT EXISTS idx_event_log_severity ON event_log(severity);

CREATE INDEX IF NOT EXISTS idx_learning_entries_pattern ON learning_entries USING GIN(to_tsvector('german', pattern));
CREATE INDEX IF NOT EXISTS idx_learning_entries_embedding ON learning_entries USING ivfflat(embedding vector_cosine_ops);

-- ==========================================
-- Trigger für updated_at
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_master_tasks_updated_at
  BEFORE UPDATE ON master_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_master_workflows_updated_at
  BEFORE UPDATE ON master_workflows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- RLS Policies (für Master-System nicht strikt erforderlich)
-- ==========================================
ALTER TABLE master_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_log ENABLE ROW LEVEL SECURITY;

-- Service-Role hat vollen Zugriff
CREATE POLICY "service_role_full_access" ON master_tasks
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access" ON master_agents
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access" ON master_workflows
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access" ON system_metrics
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access" ON learning_entries
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access" ON event_log
  FOR ALL USING (auth.role() = 'service_role');

-- Anon kann nur lesen (für Dashboard)
CREATE POLICY "anon_read_tasks" ON master_tasks
  FOR SELECT USING (auth.role() = 'anon');

CREATE POLICY "anon_read_agents" ON master_agents
  FOR SELECT USING (auth.role() = 'anon');

CREATE POLICY "anon_read_metrics" ON system_metrics
  FOR SELECT USING (auth.role() = 'anon');

-- ==========================================
-- Funktionen für Master IQ
-- ==========================================

-- Nächsten verfügbaren Agent finden
CREATE OR REPLACE FUNCTION find_available_agent(required_capability TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  agent_id UUID;
BEGIN
  IF required_capability IS NOT NULL THEN
    SELECT id INTO agent_id
    FROM master_agents
    WHERE status = 'idle'
      AND required_capability = ANY(capabilities)
    ORDER BY
      (metrics->>'success_rate')::NUMERIC DESC,
      last_active_at DESC
    LIMIT 1;
  ELSE
    SELECT id INTO agent_id
    FROM master_agents
    WHERE status = 'idle'
    ORDER BY
      (metrics->>'success_rate')::NUMERIC DESC,
      last_active_at DESC
    LIMIT 1;
  END IF;

  RETURN agent_id;
END;
$$ LANGUAGE plpgsql;

-- Task einem Agent zuweisen
CREATE OR REPLACE FUNCTION assign_task_to_agent(
  p_task_id UUID,
  p_agent_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
  -- Agent auf busy setzen
  UPDATE master_agents
  SET status = 'busy',
      current_task_id = p_task_id,
      last_active_at = NOW()
  WHERE id = p_agent_id AND status = 'idle';

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  -- Task aktualisieren
  UPDATE master_tasks
  SET assigned_agent = p_agent_id,
      status = 'assigned',
      updated_at = NOW()
  WHERE id = p_task_id AND status = 'pending';

  IF NOT FOUND THEN
    -- Rollback Agent-Status
    UPDATE master_agents
    SET status = 'idle', current_task_id = NULL
    WHERE id = p_agent_id;
    RETURN FALSE;
  END IF;

  -- Event loggen
  INSERT INTO event_log (event_type, severity, source, source_id, message, details)
  VALUES (
    'task_assigned',
    'info',
    'task',
    p_task_id,
    'Task wurde Agent zugewiesen',
    jsonb_build_object('agent_id', p_agent_id)
  );

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- System-Metriken sammeln
CREATE OR REPLACE FUNCTION collect_system_metrics()
RETURNS UUID AS $$
DECLARE
  metric_id UUID;
BEGIN
  INSERT INTO system_metrics (
    active_tasks,
    pending_queue,
    completed_today,
    failed_today,
    active_agents,
    total_agents,
    agents_utilization
  )
  SELECT
    (SELECT COUNT(*) FROM master_tasks WHERE status = 'in_progress'),
    (SELECT COUNT(*) FROM master_tasks WHERE status = 'pending'),
    (SELECT COUNT(*) FROM master_tasks WHERE status = 'completed' AND completed_at >= CURRENT_DATE),
    (SELECT COUNT(*) FROM master_tasks WHERE status = 'failed' AND updated_at >= CURRENT_DATE),
    (SELECT COUNT(*) FROM master_agents WHERE status IN ('idle', 'busy')),
    (SELECT COUNT(*) FROM master_agents),
    (SELECT COALESCE(
      (COUNT(*) FILTER (WHERE status = 'busy')::NUMERIC / NULLIF(COUNT(*), 0) * 100),
      0
    ) FROM master_agents)
  RETURNING id INTO metric_id;

  RETURN metric_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE master_tasks IS 'Zentrale Aufgabenverwaltung für NeXifyAI Master IQ';
COMMENT ON TABLE master_agents IS 'Registry aller AI-Agenten im System';
COMMENT ON TABLE master_workflows IS 'Workflow-Definitionen für automatisierte Abläufe';
COMMENT ON TABLE system_metrics IS 'Zeitreihen-Metriken für System-Monitoring';
COMMENT ON TABLE learning_entries IS 'Selbstlern-Einträge für kontinuierliche Verbesserung';
COMMENT ON TABLE event_log IS 'Ereignis-Protokoll für Audit und Debugging';
