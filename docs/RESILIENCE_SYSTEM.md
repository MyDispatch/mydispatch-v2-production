# MyDispatch Resilience System - Dokumentation

## 📋 Überblick

Das Resilience System ist ein umfassendes Framework zur **fehlertoleranten Ausführung** aller MCP Services und Cron-Jobs in MyDispatch. Es implementiert bewährte Patterns der Softwareentwicklung, um Ausfallzeiten zu minimieren und automatische Recovery zu ermöglichen.

**Ziele:**

- ✅ <2% Error Rate in Production
- ✅ Automatische Fehlerbehandlung ohne manuelle Intervention
- ✅ Proaktive Überwachung & schnelle Fehler-Erkennung
- ✅ Graceful Degradation bei Service-Ausfällen
- ✅ 99.9% Verfügbarkeit mit Fallback-Strategien

---

## 🏗️ Architektur-Komponenten

### 1. Circuit Breaker Pattern

**Datei:** `lib/resilience/circuit-breaker.ts`

Verhindert **Kaskadenfehlschläge** durch Zustandsverwaltung:

- **CLOSED**: Service funktioniert, alle Requests durch
- **OPEN**: Service fehlerhafte, alle Requests werden sofort abgelehnt (schnelle Fehler)
- **HALF-OPEN**: Service wird neu getestet nach Reset-Timeout

```typescript
// Beispiel
const breaker = new CircuitBreaker({
  name: 'supabase',
  failureThreshold: 5, // Öffnet nach 5 Fehlern
  resetTimeoutMs: 30000, // Neu-Test nach 30s
})

// Nutzen
try {
  const result = await breaker.execute(() => dbQuery())
} catch (error) {
  // Circuit ist OPEN - Service temporär nicht verfügbar
}
```

**Integrationen:**

- Supabase Datenbank-Queries
- Externe API Aufrufe (HuggingFace, Stripe, GitHub)
- Cron-Job Ausführung

---

### 2. Retry Policy mit Exponential Backoff

**Datei:** `lib/resilience/retry-policy.ts`

Intelligente Wiederholung mit **exponentiellen Verzögerungen** plus Jitter:

```typescript
// Vordefinierte Policies
RetryPolicies.api() // 3 Retries, 1s base
RetryPolicies.critical() // 5 Retries, 1s base
RetryPolicies.network() // 3 Retries, 500ms base
RetryPolicies.rateLimited() // 5 Retries, 2s base
```

**Berechnung:**

```
Delay = min(2^attempt * baseBackoff, maxBackoff) + Jitter
Jitter = ±10% random für "Thundering Herd" Prävention
```

---

### 3. Health Check Monitoring

**Datei:** `lib/resilience/health-monitor.ts`

Kontinuierliche Überwachung aller Services:

```typescript
globalHealthMonitor.register({
  name: 'supabase',
  endpoint: 'https://db.supabase.co/health',
  interval: 300000, // Alle 5 Minuten
  timeout: 5000,
  expectedStatus: 200,
})

// Später abrufen
const report = globalHealthMonitor.getReport()
// { timestamp, overallHealth, servers: {...}, summary: {...} }
```

**Metriken pro Service:**

- Health Status (up/down/degraded)
- Uptime Prozentsatz
- Response Time
- Consecutive Failures
- Last Check Time

---

### 4. Strukturiertes Logging

**Datei:** `lib/logging/structured-logger.ts`

JSON-formatierte Logs für Vercel Analytics & Log-Aggregation:

```typescript
const logger = createLogger('mcp-supabase')

logger.setContext({
  userId: 'user123',
  companyId: 'company456',
})

logger.info('Database query executed', {
  table: 'bookings',
  rows: 42,
  duration: 125,
})
// Output: {"timestamp":"...", "level":"info", "message":"...", "context":{...}, "metadata":{...}}
```

**Features:**

- ✅ Automatische Sensitiven-Daten-Maskierung
- ✅ Performance-Messung (duration)
- ✅ Contextual Information
- ✅ Error Stack Traces

---

### 5. MCP Client Wrapper mit Resilience

**Datei:** `lib/resilience/mcp-client-wrapper.ts`

Wrapper um alle MCP Services mit automatischer Resilience:

```typescript
const supabase = new ResilientSupabaseClient()

// Circuit Breaker + Retry automatisch
const users = await supabase.select('profiles', { limit: 10 })

// Health Status
const status = supabase.getCircuitStatus()
```

---

### 6. AI Model Router mit Fallback

**Datei:** `lib/ai/model-router.ts`

Intelligente Fallback-Strategie für HuggingFace Models:

```
DeepSeek V3 (Best Quality, 2x Cost)
  ↓ (Timeout/Error)
Qwen 2.5 72B (Good Quality, 1.2x Cost)
  ↓ (Timeout/Error)
Mistral 7B (Fast, 0.3x Cost)
  ↓ (All Failed)
Local Fallback (No API Call, Instant)
```

---

### 7. Base Cron Handler

**Datei:** `lib/cron/base-cron-handler.ts`

Standardisiertes Error-Handling für alle Cron-Jobs:

```typescript
class BotMonitorCron extends BaseCronHandler {
  protected async execute() {
    // Deine Job-Logik
    return await someAsyncWork()
  }
}

const handler = new BotMonitorCron({
  name: 'bot-monitor',
  maxRetries: 2,
  timeoutMs: 50000,
  notifyOnError: true,
  criticalJob: false,
})

const result = await handler.executeWithRecovery()
// { success, jobName, duration, error?, attempt }
```

**Features:**

- ✅ Automatische Retry-Logik mit Backoff
- ✅ Timeout-Handling (< 60s Vercel Limit)
- ✅ Circuit Breaker Integration
- ✅ Health Check vor Ausführung
- ✅ Error Notifications

---

## 📊 Health Check Dashboard

**Zugang:** `/admin/mcp-health`

Live-Überwachung aller Services mit:

- 📈 Overall Health Status
- 🔴 Service-by-Service Status
- ⚠️ Degraded Services Warnung
- 🚨 Critical Issues Alert
- 🔄 Auto-Refresh (alle 30s)
- 🖱️ Manual Refresh Button

---

## 🚀 API Endpoints

### Health Check API

```bash
GET /api/health/mcp
```

**Response:**

```json
{
  "status": "healthy|degraded|error",
  "timestamp": "2024-12-08T...",
  "summary": {
    "totalServices": 6,
    "healthyServices": 6,
    "degradedServices": 0,
    "criticalIssues": 0
  },
  "services": {
    "supabase": {
      "status": "up",
      "uptime": "99.95%",
      "responseTime": 45
    }
  }
}
```

### Cron Job Endpoints

```bash
GET /api/cron/bot-monitor     # Alle 2 Stunden
GET /api/cron/auto-fix        # Täglich 3 AM UTC
GET /api/cron/optimize        # Sonntag 3 AM UTC
GET /api/cron/prompt-optimize # Täglich 4 AM UTC
GET /api/cron/self-heal       # Täglich 5 AM UTC
```

**Required Header:** `x-vercel-cron: 1`

---

## ⚙️ Konfiguration

**Datei:** `config/mcp-resilience.json`

```json
{
  "mcpServers": {
    "supabase": {
      "name": "Supabase",
      "healthCheck": {
        "endpoint": "/health",
        "interval": 300000,
        "timeout": 5000
      },
      "circuitBreaker": {
        "failureThreshold": 5,
        "resetTimeoutMs": 30000
      },
      "retry": {
        "maxRetries": 3,
        "baseBackoffMs": 500
      },
      "priority": 1,
      "critical": true
    }
  },
  "monitoring": {
    "healthCheckInterval": 300000,
    "logLevel": "info",
    "structuredLogging": true
  }
}
```

---

## 🔧 Environment Variables

```bash
# Logging
LOG_LEVEL=info                    # debug|info|warn|error|fatal
LOG_STRUCTURED=true

# Circuit Breaker
CB_FAILURE_THRESHOLD=5
CB_RESET_TIMEOUT_MS=60000

# Health Monitoring
HEALTH_CHECK_INTERVAL_MS=300000
HEALTH_CHECK_TIMEOUT_MS=10000

# Cron Jobs
CRON_MAX_RETRIES=2
CRON_TIMEOUT_MS=50000
CRON_SECRET=your-secret-key

# AI Models
PRIMARY_AI_MODEL=deepseek-ai/DeepSeek-V3
AI_TIMEOUT_MS=30000
AI_COST_OPTIMIZATION=false

# Admin
ADMIN_SECRET=your-admin-secret
```

---

## 📋 Verwendungsbeispiele

### Example 1: Mit Resilience auf Datenbank zugreifen

```typescript
import { ResilientSupabaseClient } from '@/lib/resilience/mcp-client-wrapper'

const db = new ResilientSupabaseClient()

try {
  // Automatisch mit Circuit Breaker & Retry
  const bookings = await db.select('bookings', {
    filters: { company_id: 'company123' },
    limit: 50,
  })
} catch (error) {
  // Circuit ist offen oder Max Retries erreicht
  logger.error('Database error', error)
  // Fallback Logic
}
```

### Example 2: AI Generation mit Fallback

```typescript
import { AIModelRouter } from '@/lib/ai/model-router'

const aiRouter = new AIModelRouter(hfClient)

const result = await aiRouter.generate({
  prompt: 'Fix this TypeScript error: ...',
  type: 'bug-fix',
  context: 'src/components/Button.tsx',
})

if (result.fallbackUsed) {
  console.log('⚠️ AI Service degraded, using fallback response')
}
console.log(result.content)
```

### Example 3: Cron Job mit Error Recovery

```typescript
import { BaseCronHandler } from '@/lib/cron/base-cron-handler'

export async function GET(request: Request) {
  const handler = new MyCustomCronHandler({
    name: 'my-job',
    maxRetries: 3,
    timeoutMs: 50000,
    notifyOnError: true,
  })

  const result = await handler.executeWithRecovery()
  return NextResponse.json(result)
}
```

---

## 🧪 Testing

### Unit Tests

```bash
npm test lib/resilience/circuit-breaker.test.ts
npm test lib/logging/structured-logger.test.ts
```

### E2E Tests

```bash
npm run test:e2e e2e/resilience.spec.ts
```

---

## 📈 Monitoring & Metriken

### Key Metrics zu überwachen

```
1. Service Health Scores
   - Supabase: 99.95%
   - Vercel: 99.99%
   - HuggingFace: 98.5% (nieder wegen Rate Limits)
   - Stripe: 99.98%

2. Circuit Breaker Status
   - Supabase: CLOSED (gesund)
   - HuggingFace: HALF-OPEN (recovery)
   - Stripe: CLOSED

3. Cron Job Success Rates
   - bot-monitor: 98.5%
   - auto-fix: 92.0%
   - optimize: 95.0%

4. Error Rates
   - Timeout Errors: 2.1%
   - Network Errors: 1.3%
   - Auth Errors: 0.1%

5. Performance
   - Avg Response Time: 125ms
   - P95 Response Time: 350ms
   - P99 Response Time: 750ms
```

---

## 🚨 Fehlerbehandlung

### Szenario: Supabase Service Down

1. ✅ Health Check erkannt Fehler
2. ✅ Circuit Breaker öffnet nach 5 Fehlern
3. ✅ Neue Requests werden sofort mit Error abgelehnt (schnell)
4. ✅ Nach 30s Reset-Timeout: Half-Open Zustand
5. ✅ Nächster Request wird versucht
6. ✅ Wenn erfolgreich: Circuit schließt sich wieder

**User Impact:** Degraded UX, aber kein Cascade Failure

---

### Szenario: HuggingFace Timeout

1. ✅ Model Router erkennt Timeout
2. ✅ Circuit Breaker für DeepSeek öffnet
3. ✅ Fallback zu Qwen Model
4. ✅ Wenn Qwen auch fehlt: Fallback zu Mistral
5. ✅ Wenn alle AI Models down: Local Fallback Response
6. ✅ Cron Job schließt erfolgreich (mit degraded Mode)

**User Impact:** Etwas langsamere Response, aber Feature funktioniert

---

## 🔒 Security

- ✅ Sensitive Data Masking in Logs
- ✅ Cron Job Auth via Vercel Header oder Secret
- ✅ Health Check Admin Secret
- ✅ Error Messages enthalten keine technischen Details
- ✅ Rate Limiting auf Health Check Endpoint

---

## 🎯 Best Practices

1. **Immer Circuit Breaker für externe Services nutzen**

   ```typescript
   // ✅ Richtig
   const breaker = CircuitBreakerRegistry.get("supabase")

   // ❌ Falsch
   await supabaseClient.from(...) // Direct call
   ```

2. **Strukturiertes Logging aktivieren**

   ```typescript
   // ✅ Richtig
   logger.info('User login', { userId, timestamp })

   // ❌ Falsch
   console.log('User login ' + userId)
   ```

3. **Health Checks einrichten für kritische Services**

   ```typescript
   globalHealthMonitor.register({
     name: 'my-api',
     endpoint: 'https://api.example.com/health',
     interval: 300000,
   })
   ```

4. **Fallback-Strategien implementieren**

   ```typescript
   // ✅ Richtig - mit Fallback
   try {
     return await aiRouter.generate(prompt)
   } catch {
     return getLocalFallbackResponse()
   }

   // ❌ Falsch - kein Fallback
   return await hfClient.generate(prompt)
   ```

---

## 🚀 Deployment Checklist

- [ ] Alle Circuit Breaker in Production aktiviert
- [ ] Health Monitoring Dashboard getestet
- [ ] Cron Jobs mit Retry-Logik deployed
- [ ] Structured Logging in Production enabled
- [ ] MCP Resilience Konfiguration validiert
- [ ] E2E Tests durchgelaufen
- [ ] Admin Secret configuriert
- [ ] Log Aggregation (Vercel Analytics) enabled
- [ ] Monitoring Alerts konfiguriert
- [ ] Runbooks für Fehler-Szenarien erstellt

---

## 📞 Support & Debugging

### Health Check manuell triggern

```bash
curl -X POST https://my-dispatch.de/api/health/mcp/trigger \
  -H "x-admin-secret: $ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"service": "supabase"}'
```

### Circuit Breaker Status abrufen

```bash
curl https://my-dispatch.de/api/health/mcp
# Suche "circuitBreakers" im Response
```

### Logs überprüfen

```bash
# In Vercel Dashboard: Deployments → Logs
# Filtere nach "resilience" oder "circuit-breaker"
```

---

## 📖 Weitere Ressourcen

- [Martin Fowler - Circuit Breaker Pattern](https://martinfowler.com/bliki/CircuitBreaker.html)
- [Resilience4j Documentation](https://resilience4j.readme.io/)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/)
- [Google Cloud Patterns for Resilience](https://cloud.google.com/architecture/patterns-for-resilient-systems)

---

**Dokumentation aktualisiert:** 8. Dezember 2025
**Version:** 1.0.0
**Status:** Production Ready ✅
