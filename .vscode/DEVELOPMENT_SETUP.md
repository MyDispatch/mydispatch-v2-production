# MyDispatch VSCode Development Setup

## ✅ Entwicklungsumgebung optimiert

### Terminal-Konfiguration

**PowerShell Profile aktiviert:**

- Location: `.vscode/profile.ps1`
- Wird automatisch bei jedem neuen Terminal geladen
- Enthält Quick Commands, Git Shortcuts, Health Checks

**Verfügbare Shortcuts:**

#### Development

```powershell
dev          # pnpm dev (Start dev server)
build        # pnpm build (Production build)
lint         # pnpm lint (Run ESLint)
typecheck    # pnpm type-check (TypeScript validation)
test         # pnpm test:e2e (Playwright E2E tests)
quality      # pnpm quality:check (Full quality check)
```

#### Git

```powershell
gs           # git status --short
gl           # git log --oneline -10
gp           # git pull
gps          # git push
gc "message" # git commit -m "message"
```

#### Utilities

```powershell
health-check # System health (Git, Node, pnpm, Next.js)
clean-build  # Remove .next and cache
clean-all    # Deep clean (node_modules + build)
info         # Show project info and commands
```

### VSCode Tasks

Verwende `Ctrl+Shift+B` (Build) oder `Ctrl+Shift+P` → "Tasks: Run Task":

1. **Build (Production)** - `pnpm build` (Default)
2. **Dev Server** - `pnpm dev` (Background)
3. **Lint (ESLint)** - `pnpm lint`
4. **Type Check (TypeScript)** - `pnpm type-check`
5. **Quality Check (Full)** - `pnpm quality:check`

### Package Scripts

Alle verfügbaren Scripts (aus `package.json`):

#### Core Development

- `pnpm dev` - Development server (localhost:3000)
- `pnpm build` - Production build
- `pnpm start` - Start production server
- `pnpm lint` - ESLint check
- `pnpm validate` - Full validation (lint + type-check + build)

#### Testing

- `pnpm test:e2e` - Run Playwright E2E tests
- `pnpm test:e2e:ui` - E2E tests with UI
- `pnpm test:e2e:debug` - Debug E2E tests

#### Quality & CI/CD

- `pnpm quality:check` - Auto quality check (TypeScript strict)
- `pnpm quality:watch` - Watch mode quality checks
- `pnpm validate:security` - Security validation
- `pnpm validate:performance` - Performance checks
- `pnpm validate:accessibility` - Accessibility audit

#### Bot System

- `pnpm bots:start` - Start automation bots
- `pnpm monitor:bots` - Monitor bot status
- `pnpm test:bots` - Test all bots

#### Optimization

- `pnpm optimize:all` - Fix design + optimize performance
- `pnpm fix:design` - Fix design violations
- `pnpm optimize:performance` - Performance optimization

### Editor-Konfiguration

**Auto-Format on Save:**

- Prettier (2 spaces, single quotes, no semicolons)
- ESLint auto-fix enabled
- TypeScript strict mode

**Extensions empfohlen:**

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript and JavaScript Language Features
- GitHub Copilot (aktiviert für TypeScript/React)

### Tastenkombinationen

- `Ctrl+Shift+B` - Build Task ausführen
- `Ctrl+Shift+P` - Command Palette
- `Ctrl+`` - Terminal öffnen/schließen
- `Ctrl+K Ctrl+T` - Theme wechseln
- `F5` - Debugger starten

### Health Check

Führe `health-check` im Terminal aus, um zu validieren:

- ✅ Git funktional
- ✅ Node.js installiert
- ✅ pnpm verfügbar
- ✅ Next.js dependencies installiert

### Troubleshooting

**Problem: Terminal lädt Profile nicht**
→ Lösung: Neue Terminal-Instanz öffnen (`Ctrl+Shift+`` oder "Terminal: Create New Terminal")

**Problem: Commands nicht erkannt**
→ Lösung: `pnpm install` ausführen, um dependencies zu installieren

**Problem: ESLint Errors**
→ Lösung: `pnpm lint` ausführen und Fehler beheben, oder Auto-Fix nutzen

**Problem: TypeScript Errors**
→ Lösung: `pnpm type-check` für Details, oder VS Code "TypeScript: Restart TS Server"

### Next Steps

1. **Development starten:**

   ```powershell
   dev  # oder: pnpm dev
   ```

2. **Quality Check ausführen:**

   ```powershell
   quality  # oder: pnpm quality:check
   ```

3. **E2E Tests:**

   ```powershell
   test  # oder: pnpm test:e2e
   ```

4. **Production Build:**
   ```powershell
   build  # oder: pnpm build
   ```

---

## MCP Server Konfiguration

### Zentrale Konfiguration

Alle MCP-Server sind in `config/mcp-unified.json` definiert:

| Server      | Zweck                   | Projekt-ID                            |
| ----------- | ----------------------- | ------------------------------------- |
| Supabase    | Database, Auth, Storage | `ykfufejycdgwonrlbhzn`                |
| Vercel      | Deployments             | `prj_xScv2ob4tTu8QCJNZgQMXm54eqPs`    |
| GitHub      | Source Control          | `MyDispatch/mydispatch-v2-production` |
| Stripe      | Payments                | Live Mode                             |
| HuggingFace | AI Models               | DeepSeek-V3                           |
| Resend      | Email                   | `noreply@my-dispatch.de`              |

### MCP Tool Hinweis

⚠️ **WICHTIG**: Bei der Nutzung von Supabase MCP-Tools:

- Verwende `mcp_supabase-mcp-_*` Tools mit explizitem `project_id` Parameter
- Die `mcp_supabase_*` Tools (ohne `-mcp-`) können auf ein falsches Projekt zeigen
- Immer `project_id: "ykfufejycdgwonrlbhzn"` angeben

### Ausstehende Datenbankmigrationen

Die Migration in `supabase/migrations/20251209_cleanup_policies_and_functions.sql` muss manuell angewendet werden:

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/sql
2. Kopiere den Inhalt der Migration
3. Führe aus und verifiziere

---

**🎯 Alle Befehle sind nun optimiert und funktionsfähig!**
