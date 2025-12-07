# MyDispatch Entwickler-Werkzeuge

## 📋 Übersicht

Diese Dokumentation beschreibt alle verfügbaren Werkzeuge für Entwicklung, Wartung und Qualitätssicherung des MyDispatch-Projekts.

---

## 🛠️ Core-Module (`lib/core/`)

### `app-config.ts` - Zentrale Konfiguration

**Import:**

```typescript
import { APP, COMPANY, DESIGN, TARIFFS, SUPABASE, API } from '@/lib/core'
```

**Verfügbare Exports:**

- `ENV` - Umgebungsvariablen (isDev, isProd, isTest)
- `APP` - App-Metadaten (name, version, URLs)
- `COMPANY` - Firmendaten (Nexify UG)
- `SUPABASE` - Supabase-Konfiguration
- `TARIFFS` - Tarif-Informationen
- `DESIGN` - Design-System-Konstanten
- `FEATURES` - Feature-Flags
- `API` - API-Endpoints
- `VALIDATION` - Validierungsregeln

**Hilfsfunktionen:**

```typescript
formatCurrency(99.99) // "99,99 €"
formatDate(new Date()) // "07.12.2025"
formatPhone('+4917672477746') // "+49 176 72477746"
isFeatureEnabled('aiChat') // true/false
getTariffLimits('business') // { drivers: -1, ... }
isLimitReached('starter', 'drivers', 3) // true
```

### `dev-tools.ts` - Entwickler-Werkzeuge

**Import:**

```typescript
import { createLogger, perf, errorTracker, retry, debounce } from '@/lib/core'
```

**Logger:**

```typescript
const log = createLogger('MyComponent')
log.debug('Debug-Nachricht')
log.info('Info-Nachricht')
log.warn('Warnung')
log.error('Fehler')
```

**Performance-Monitoring:**

```typescript
perf.start('api-call')
await fetchData()
perf.end('api-call') // Gibt Dauer in ms aus

// Oder mit Wrapper
const result = await perf.measureAsync('api-call', () => fetchData())
```

**Error-Tracking:**

```typescript
try {
  // ...
} catch (error) {
  const errorId = errorTracker.track(error, { context: 'MyComponent' })
}
```

**Retry mit Backoff:**

```typescript
const result = await retry(() => fetchUnstableAPI(), {
  maxRetries: 3,
  baseDelay: 1000,
  onRetry: (attempt, error) => console.log(`Retry ${attempt}`),
})
```

**Utility-Funktionen:**

```typescript
const debouncedFn = debounce(fn, 300)
const throttledFn = throttle(fn, 1000)
const cloned = deepClone(object)
const merged = deepMerge(target, source)
```

### `ui-utils.ts` - UI-Hilfsfunktionen

**Import:**

```typescript
import { cn, responsive, typography, layout, variants, a11y } from '@/lib/core'
```

**Class Names kombinieren:**

```typescript
cn('base-class', condition && 'conditional-class', { 'object-class': true })
```

**Responsive Klassen:**

```typescript
responsive('text-sm', { md: 'text-base', lg: 'text-lg' })
// Ausgabe: "text-sm md:text-base lg:text-lg"
```

**Vordefinierte Stile:**

```typescript
<h1 className={typography.h1}>Überschrift</h1>
<div className={layout.container}>Inhalt</div>
<button className={cn(variants.button.primary, variants.size.md)}>Button</button>
<a className={a11y.focusRing}>Link mit Focus-Ring</a>
```

**Farb-Utilities:**

```typescript
hexToRgb('#343f60') // { r: 52, g: 63, b: 96 }
rgbToHex(52, 63, 96) // "#343f60"
adjustBrightness('#343f60', 20) // Hellere Variante
getContrastColor('#343f60') // "#ffffff"
generateColorPalette('#343f60') // { 50: ..., 100: ..., ... }
```

---

## 📊 Quality-Scripts (`scripts/quality/`)

### Projekt-Status anzeigen

```bash
node scripts/quality/project-status.js
```

Zeigt:

- Paket-Informationen (Name, Version, Dependencies)
- Git-Status (Branch, Commit, uncommitted)
- Datei-Statistik (TS, TSX, CSS, JSON)
- Verzeichnis-Größen
- Umgebungs-Status
- Build-Status

### Auto-Optimizer ausführen

```bash
# Nur prüfen
node scripts/quality/auto-optimizer.js

# Mit automatischer Behebung
node scripts/quality/auto-optimizer.js --fix

# Mit detaillierter Ausgabe
node scripts/quality/auto-optimizer.js --verbose
```

Prüft:

- Unbenutzte Imports
- Fehlende "use client" Direktiven
- Console.log Statements
- TODO/FIXME Kommentare
- Template Literal Syntax
- TypeScript any Types
- Falsche Supabase Project IDs

### Vollständiger System-Check

```bash
node scripts/quality/full-system-check.js
```

---

## 🎨 Design-System (`lib/design-system/`)

### Design-Tokens

**Import:**

```typescript
import { DESIGN_TOKENS, colors, spacing, elevation } from '@/lib/design-system/design-tokens'
```

**CI-Blau (Markenfarbe):**

```typescript
colors.ciBlau.DEFAULT // "#343f60"
colors.ciBlau[50] // "#f4f5f8"
colors.ciBlau[900] // "#2a3349"
```

**Semantische Farben:**

```typescript
colors.success.DEFAULT // "#10b981"
colors.warning.DEFAULT // "#f59e0b"
colors.error.DEFAULT // "#ef4444"
colors.info.DEFAULT // "#3b82f6"
```

**Shadows/Elevation:**

```typescript
elevation.sm // Subtle shadow
elevation.md // Standard shadow
elevation.lg // Prominent shadow
elevation.glow // CI-Blau glow effect
```

**Motion/Animation:**

```typescript
motion.duration.fast // "100ms"
motion.duration.normal // "200ms"
motion.timing.easeInOut // "cubic-bezier(0.4, 0, 0.2, 1)"
```

---

## 🔌 API-Endpoints

### Health Check

```
GET /api/health
```

Prüft Status aller Services (Supabase, Environment, Stripe)

### Settings API

```
GET /api/settings  - Aktuelle Einstellungen abrufen
POST /api/settings - Einstellungen speichern
```

---

## 📦 pnpm Scripts

### Entwicklung

```bash
pnpm dev        # Development Server starten
pnpm build      # Production Build
pnpm start      # Production Server
```

### Qualität

```bash
pnpm lint           # ESLint ausführen
pnpm validate       # Lint + Type-Check + Build
pnpm quality:check  # Vollständige Qualitätsprüfung
pnpm system:check   # System-Status prüfen
```

### Testing

```bash
pnpm test:e2e      # E2E Tests mit Playwright
pnpm test:e2e:ui   # E2E Tests mit UI
pnpm test:bots     # Bot-Tests
```

### CI/CD

```bash
pnpm bots:start    # Bots starten
pnpm monitor:bots  # Bot-Monitoring
pnpm fix:design    # Design-Verletzungen beheben
pnpm optimize:all  # Alle Optimierungen
```

---

## 🔧 Konfigurationsdateien

| Datei                                | Beschreibung                   |
| ------------------------------------ | ------------------------------ |
| `lib/core/app-config.ts`             | Zentrale App-Konfiguration     |
| `lib/design-system/design-tokens.ts` | Design-Tokens                  |
| `config/design-tokens.ts`            | Erweiterte Design-Tokens       |
| `config/mcp-supabase.json`           | Supabase MCP-Konfiguration     |
| `config/mcp-huggingface.json`        | Hugging Face MCP-Konfiguration |
| `tsconfig.json`                      | TypeScript-Konfiguration       |
| `tailwind.config.ts`                 | Tailwind-Konfiguration         |
| `next.config.mjs`                    | Next.js-Konfiguration          |

---

## 📝 Best Practices

### 1. Immer zentrale Konfiguration nutzen

```typescript
// ✅ Richtig
import { APP, SUPABASE } from '@/lib/core'
const apiUrl = APP.url.current

// ❌ Falsch
const apiUrl = 'https://my-dispatch.de'
```

### 2. Logger statt console.log

```typescript
// ✅ Richtig
const log = createLogger('MyComponent')
log.info('Daten geladen')

// ❌ Falsch
console.log('Daten geladen')
```

### 3. Design-Tokens für Farben

```typescript
// ✅ Richtig
import { colors } from '@/lib/design-system/design-tokens'
style={{ color: colors.ciBlau.DEFAULT }}

// ❌ Falsch
style={{ color: '#343f60' }}
```

### 4. cn() für Klassen-Kombinationen

```typescript
// ✅ Richtig
<div className={cn('base', isActive && 'active', className)}>

// ❌ Falsch
<div className={`base ${isActive ? 'active' : ''} ${className}`}>
```

---

**Version:** 2.0.1
**Zuletzt aktualisiert:** 07.12.2025
