# GitHub Repository Security Configuration

## Branch Protection Rulesets

### Empfohlene Konfiguration für `main` Branch

**Hinweis:** Für private Repositories ist ein GitHub Team-Upgrade erforderlich.

---

## 1. Ruleset: `main-protection`

### Enforcement Status

- **Active** (Nach GitHub Team Upgrade)

### Target Branches

- Include: `main`
- Include: `master` (falls vorhanden)

### Empfohlene Rules

#### ✅ Aktivieren (Kritisch)

| Rule                                      | Beschreibung                    | Priorität |
| ----------------------------------------- | ------------------------------- | --------- |
| **Require a pull request before merging** | Keine direkten Pushes auf main  | Kritisch  |
| **Require status checks to pass**         | CI muss grün sein               | Kritisch  |
| **Block force pushes**                    | Verhindert History-Manipulation | Kritisch  |
| **Restrict deletions**                    | main darf nicht gelöscht werden | Kritisch  |

#### ✅ Aktivieren (Empfohlen)

| Rule                               | Beschreibung                      | Priorität |
| ---------------------------------- | --------------------------------- | --------- |
| **Require code scanning results**  | CodeQL muss laufen                | Hoch      |
| **Require deployments to succeed** | Vercel Preview muss funktionieren | Hoch      |
| **Require linear history**         | Saubere Git-Historie              | Mittel    |

#### ⚙️ Optional

| Rule                                      | Beschreibung           |
| ----------------------------------------- | ---------------------- |
| Require signed commits                    | Für erhöhte Sicherheit |
| Automatically request Copilot code review | AI Code Review         |

---

## 2. Required Status Checks

Diese Status Checks sollten als "required" markiert werden:

```
ci-cd / Lint & Type Check
ci-cd / Build Application
ci-cd / Run Tests
security / Dependency Audit
security / CodeQL Analysis
```

---

## 3. Bypass List (Optional)

Falls Automatisierung benötigt wird:

- `github-actions[bot]` - Für Auto-Fix Workflow
- `dependabot[bot]` - Für Dependency Updates

---

## 4. Manuelle Einrichtung

### Schritt-für-Schritt:

1. Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/rules
2. Klicke auf "New branch ruleset"
3. Name: `main-protection`
4. Enforcement: `Active`
5. Target branches: Add target → Include → `main`
6. Aktiviere die oben genannten Rules
7. Speichern

---

## 5. Alternative: Branch Protection Rules (Classic)

Falls Rulesets nicht verfügbar sind, nutze die klassische Branch Protection:

1. Gehe zu: Settings → Branches → Add branch protection rule
2. Branch name pattern: `main`
3. Aktiviere:
   - ☑️ Require a pull request before merging
   - ☑️ Require status checks to pass before merging
   - ☑️ Require branches to be up to date before merging
   - ☑️ Do not allow bypassing the above settings
   - ☑️ Restrict who can push to matching branches

---

## 6. GitHub Actions Secrets (Bereits konfiguriert)

Stelle sicher, dass folgende Secrets gesetzt sind:

| Secret                          | Beschreibung           |
| ------------------------------- | ---------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase Project URL   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key      |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase Service Role  |
| `VERCEL_TOKEN`                  | Vercel API Token       |
| `VERCEL_ORG_ID`                 | Vercel Organization ID |
| `VERCEL_PROJECT_ID`             | Vercel Project ID      |
| `STRIPE_SECRET_KEY`             | Stripe Secret Key      |
| `STRIPE_WEBHOOK_SECRET`         | Stripe Webhook Secret  |
| `CRON_SECRET`                   | Secret für Cron-Jobs   |

---

## 7. Repository Settings Checkliste

- [ ] Branch Protection aktiviert
- [ ] Required Status Checks konfiguriert
- [ ] Dependabot aktiviert
- [ ] Security Advisories aktiviert
- [ ] Secret Scanning aktiviert
- [ ] Code Scanning (CodeQL) aktiviert
- [ ] Vulnerability Alerts aktiviert
