# NeXifyAI Master IQ - Architektur-Dokumentation

**Stand:** 09.12.2025 | **Version:** 1.0.0

---

## 🧠 Übersicht

**NeXifyAI Master IQ** ist der zentrale Orchestrator für das gesamte NeXify-System. Er überwacht, koordiniert und optimiert alle AI-Agenten und Systeme.

### Kernprinzipien

1. **Überwachung** - Kontinuierliches Monitoring aller Systeme und Agenten
2. **Strukturierung** - Aufträge werden geplant und dokumentiert, NICHT direkt ausgeführt
3. **Selbstlernen** - Kontinuierliche Verbesserung durch Feedback-Loops
4. **Defense-in-Depth** - Mehrschichtige Sicherheit (Auth → RLS → Validation)

---

## 🏗️ Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                     NeXifyAI Master IQ                          │
│              Supabase: twkdrljfjkbypyhdnhyw                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ Orchestrator│→ │Task Manager │→ │ Agent Pool  │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
│         ↓                                   ↓                   │
│  ┌─────────────┐                   ┌─────────────┐              │
│  │  Workflows  │                   │  Metriken   │              │
│  └─────────────┘                   └─────────────┘              │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                       MyDispatch SaaS                           │
│              Supabase: ykfufejycdgwonrlbhzn                     │
├─────────────────────────────────────────────────────────────────┤
│  Bookings │ Drivers │ Customers │ Invoices │ Vehicles          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📂 Dateistruktur

```
lib/ai/nexifyai/
├── index.ts              # Haupt-Export (alle Module)
├── config.ts             # OpenAI Konfiguration
├── types.ts              # TypeScript-Typen
├── agent.ts              # Basis-Agent für MyDispatch
├── client.ts             # OpenAI API Client
├── task-manager.ts       # Task-Verwaltung (lokal)
├── learning-manager.ts   # Selbstlern-System
├── vector-sync.ts        # Vector Store Synchronisation
├── master-client.ts      # 🆕 Supabase-Client für Master IQ
└── master-orchestrator.ts# 🆕 Orchestrator-Logik

app/api/ai/nexifyai/
├── route.ts              # Chat-API für NeXifyAI Agent
├── sync/route.ts         # Vector Store Sync API
└── master/route.ts       # 🆕 Master IQ API

supabase/migrations/
└── 040_nexifyai_master_schema.sql  # 🆕 Master IQ Datenbankschema
```

---

## 🔐 Supabase-Projekte

### MyDispatch (Produktion)

- **Projekt-ID:** `ykfufejycdgwonrlbhzn`
- **URL:** `https://ykfufejycdgwonrlbhzn.supabase.co`
- **Zweck:** SaaS-Plattform für Kunden
- **Tabellen:** profiles, companies, bookings, drivers, vehicles, customers, invoices, etc.

### NeXifyAI Master IQ

- **Projekt-ID:** `twkdrljfjkbypyhdnhyw`
- **URL:** `https://twkdrljfjkbypyhdnhyw.supabase.co`
- **MCP:** `https://mcp.supabase.com/mcp?project_ref=twkdrljfjkbypyhdnhyw`
- **Zweck:** Interner AI-Orchestrator
- **Tabellen:** master_tasks, master_agents, master_workflows, system_metrics, learning_entries, event_log

---

## 🔑 Konfiguration (.env.local)

```bash
# MyDispatch Supabase
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...

# NeXifyAI Master IQ Supabase (separates Projekt)
NEXIFYAI_MASTER_SUPABASE_URL=https://twkdrljfjkbypyhdnhyw.supabase.co
NEXIFYAI_MASTER_SUPABASE_ANON_KEY=...
NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY=...

# OpenAI
OPENAI_API_KEY=sk-proj-...
NEXIFYAI_ASSISTANT_ID=asst_q9v3fPTIvfACHNx04aJDS2PB
NEXIFYAI_VECTOR_STORE_ID=vs_69382330fae481919429750c2fa90e4c

# Vercel Deployments
NEXIFYAI_VERCEL_PROJECT_ID=prj_nxuo9HGneW1pkRbitWcsmyGJwkC2
NEXIFYAI_GATEWAY_PROJECT_ID=prj_yPnb9gGrH8eIPnX6IXMznkStcJHH
```

---

## 🔄 Workflow-Phasen

Der Master IQ arbeitet in 6 strukturierten Phasen:

| Phase | Name              | Beschreibung                            |
| ----- | ----------------- | --------------------------------------- |
| 1     | `ist_analysis`    | 🔍 Aktuellen Systemzustand erfassen     |
| 2     | `data_collection` | 📊 Metriken sammeln und speichern       |
| 3     | `reflection`      | 🤔 Erkenntnisse aus den Daten ziehen    |
| 4     | `dependencies`    | 🔗 Abhängigkeiten zwischen Tasks prüfen |
| 5     | `planning`        | 📝 Orchestrierungsplan erstellen        |
| 6     | `documentation`   | 📄 Ergebnisse protokollieren            |

---

## 📡 API Endpoints

### POST /api/ai/nexifyai/master

**Actions:**

- `status` - Aktuellen Status abrufen
- `initialize` - Master IQ initialisieren
- `orchestrate` - Orchestrierungszyklus ausführen
- `create_task` - Neuen Task erstellen
- `stop` - Orchestrator stoppen

**Beispiel:**

```typescript
const response = await fetch('/api/ai/nexifyai/master', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'create_task',
    taskTitle: 'Code-Review durchführen',
    taskDescription: 'Überprüfe die neuen API-Änderungen',
    taskPriority: 'high',
    taskCategory: 'development',
  }),
})
```

---

## 🗃️ Datenbankschema (Master IQ)

### master_tasks

| Spalte         | Typ   | Beschreibung                                              |
| -------------- | ----- | --------------------------------------------------------- |
| id             | UUID  | Primary Key                                               |
| title          | TEXT  | Aufgabentitel                                             |
| description    | TEXT  | Beschreibung                                              |
| status         | TEXT  | pending, assigned, in_progress, review, completed, failed |
| priority       | TEXT  | low, medium, high, critical                               |
| assigned_agent | UUID  | Zugewiesener Agent                                        |
| metadata       | JSONB | Zusätzliche Daten                                         |

### master_agents

| Spalte       | Typ    | Beschreibung                               |
| ------------ | ------ | ------------------------------------------ |
| id           | UUID   | Primary Key                                |
| name         | TEXT   | Agent-Name                                 |
| type         | TEXT   | worker, specialist, reviewer, orchestrator |
| capabilities | TEXT[] | Fähigkeiten                                |
| status       | TEXT   | idle, busy, offline, error                 |
| metrics      | JSONB  | Performance-Metriken                       |

### system_metrics

| Spalte           | Typ         | Beschreibung      |
| ---------------- | ----------- | ----------------- |
| id               | UUID        | Primary Key       |
| timestamp        | TIMESTAMPTZ | Zeitstempel       |
| active_tasks     | INTEGER     | Aktive Tasks      |
| active_agents    | INTEGER     | Aktive Agents     |
| success_rate_24h | NUMERIC     | Erfolgsrate (24h) |

---

## 🚀 Vercel Deployments

| Projekt                | Domain                                            | Projekt-ID                       |
| ---------------------- | ------------------------------------------------- | -------------------------------- |
| nexifyai-asistent      | vercel.com/mydispatchs-projects/nexifyai-asistent | prj_nxuo9HGneW1pkRbitWcsmyGJwkC2 |
| vercel-ai-gateway-demo | vercel-ai-gateway-demo-seven-beta.vercel.app      | prj_yPnb9gGrH8eIPnX6IXMznkStcJHH |

---

## 🔒 Sicherheit

### Authentifizierung

- Master IQ API nur für `nexify.login@gmail.com` oder Admins zugänglich
- JWT-basierte Auth über Supabase
- Service-Role-Key für interne Operationen

### RLS Policies

- `service_role` hat vollen Zugriff
- `anon` kann nur lesen (für Dashboard)
- Alle Tabellen haben RLS aktiviert

---

## 📋 Nächste Schritte

1. [ ] Master IQ Supabase-Schema deployen (`supabase db push`)
2. [ ] Agents in `master_agents` registrieren
3. [ ] Dashboard-UI für Master IQ erstellen
4. [ ] Scheduled Jobs für automatische Orchestrierung
5. [ ] Webhook-Integration für externe Trigger
6. [ ] Learning-System mit Embeddings implementieren

---

## 📖 Weitere Dokumentation

- [API & Edge Functions](./docs/API_EDGE_FUNCTIONS.md)
- [Datenbank-Schema](./docs/DATABASE_SCHEMA.md)
- [Sicherheits-Audit](./CODE_AUDIT_REPORT.md)
- [Copilot Instructions](./.github/copilot-instructions.md)
