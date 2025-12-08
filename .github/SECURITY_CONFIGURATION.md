# GitHub Repository Security Configuration

> **Zuletzt aktualisiert:** 8. Dezember 2025
> **Repository:** `MyDispatch/mydispatch-v2-production`

---

## 🛡️ Aktives Ruleset: `Copilot_Rules`

**Ruleset ID:** `10913709`
**Enforcement:** `active`
**Target:** `~DEFAULT_BRANCH` + `~ALL` (alle Branches)

### ⚠️ Konfigurationsproblem erkannt

> **WARNUNG:** Die Einträge `refs/heads/github-actions[bot]` und `refs/heads/dependabot[bot]`
> sind unter **Target Branches** statt **Bypass Actors** konfiguriert!
>
> **Fix:** Entferne diese aus "Target branches" - sie sind bereits korrekt unter Bypass Actors.

### Direkt-Link zur Konfiguration

🔗 https://github.com/MyDispatch/mydispatch-v2-production/settings/rules/10913709

---

## 📋 Aktivierte Rules

| Rule                       | Parameter                                                                   | Status   |
| -------------------------- | --------------------------------------------------------------------------- | -------- |
| **Copilot Code Review**    | `review_on_push: true`, `review_draft_pull_requests: true`                  | ✅ Aktiv |
| **Code Scanning (CodeQL)** | `security_alerts_threshold: high_or_higher`, `alerts_threshold: errors`     | ✅ Aktiv |
| **Analysis Tools**         | CodeQL, ESLint, PMD                                                         | ✅ Aktiv |
| **Code Quality**           | `severity: all`                                                             | ✅ Aktiv |
| **Pull Request Required**  | `required_approving_review_count: 0`, `dismiss_stale_reviews_on_push: true` | ✅ Aktiv |
| **Required Signatures**    | GPG-signierte Commits erforderlich                                          | ✅ Aktiv |
| **Linear History**         | Rebase/Squash only                                                          | ✅ Aktiv |
| **Block Deletion**         | Branch-Löschung verhindert                                                  | ✅ Aktiv |
| **Block Force Push**       | `non_fast_forward` blockiert                                                | ✅ Aktiv |

---

## ⚠️ Wichtige Hinweise

### 1. Signierte Commits einrichten (ERFORDERLICH)

Die Regel `required_signatures` ist aktiv. Du musst GPG-signierte Commits verwenden:

```bash
# GPG-Key generieren (falls noch nicht vorhanden)
gpg --full-generate-key

# Key ID finden
gpg --list-secret-keys --keyid-format=long

# Git konfigurieren
git config --global user.signingkey YOUR_KEY_ID
git config --global commit.gpgsign true

# Public Key zu GitHub hinzufügen
gpg --armor --export YOUR_KEY_ID
# Kopiere Output nach: https://github.com/settings/keys → New GPG Key
```

### 2. Direktes Pushen auf `main` ist blockiert

Alle Änderungen müssen über **Pull Requests** erfolgen:

```bash
# Feature-Branch erstellen
git checkout -b feature/meine-aenderung

# Änderungen committen (signiert!)
git commit -S -m "feat: Neue Funktion"

# Branch pushen
git push origin feature/meine-aenderung

# PR erstellen via GitHub oder CLI
gh pr create --title "Neue Funktion" --body "Beschreibung"
```

### 3. Bypass Actors ✅ KONFIGURIERT

Folgende Actors können das Ruleset umgehen:

| Actor Type                   | Actor ID | Bypass Mode |
| ---------------------------- | -------- | ----------- |
| OrganizationAdmin            | -        | always      |
| DeployKey                    | -        | always      |
| RepositoryRole (Maintain)    | 2        | always      |
| RepositoryRole (Write)       | 4        | always      |
| RepositoryRole (Admin)       | 5        | always      |
| Integration (GitHub Actions) | 8329     | always      |
| Integration (Dependabot)     | 13473    | always      |
| Integration (Vercel)         | 29110    | always      |
| Integration                  | 34557    | always      |
| Integration                  | 330661   | always      |
| Integration                  | 353721   | always      |
| Integration                  | 1143301  | always      |
| Integration                  | 1144995  | always      |

> ✅ GitHub Actions, Dependabot und Vercel können jetzt automatisch pushen.

---

## 🔧 Empfohlene Anpassungen

### Target Branches korrigieren ⚠️

Aktuelle Konfiguration (FEHLERHAFT):

```json
"include": [
  "~DEFAULT_BRANCH",
  "refs/heads/github-actions[bot]",  // ❌ Falsch - kein Branch!
  "refs/heads/dependabot[bot]",      // ❌ Falsch - kein Branch!
  "~ALL"
]
```

**Empfohlene Konfiguration:**

```json
"include": [
  "~DEFAULT_BRANCH"  // Nur main/master
]
```

**So beheben:**

1. Öffne: https://github.com/MyDispatch/mydispatch-v2-production/settings/rules/10913709
2. Unter "Target branches" → Entferne alle Einträge außer "Default branch"
3. Speichern

> **Hinweis:** `github-actions[bot]` und `dependabot[bot]` sind bereits korrekt als Bypass Actors konfiguriert!

### Signierte Commits deaktivieren (falls problematisch)

Falls GPG-Setup nicht möglich ist:

1. Öffne das Ruleset
2. Deaktiviere "Require signed commits"
3. Speichern

---

## 🔐 GitHub Actions Secrets

| Secret                          | Beschreibung           | Status          |
| ------------------------------- | ---------------------- | --------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase Project URL   | ✅ Erforderlich |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anon Key      | ✅ Erforderlich |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase Service Role  | ✅ Erforderlich |
| `VERCEL_TOKEN`                  | Vercel API Token       | ✅ Erforderlich |
| `VERCEL_ORG_ID`                 | Vercel Organization ID | ✅ Erforderlich |
| `VERCEL_PROJECT_ID`             | Vercel Project ID      | ✅ Erforderlich |
| `STRIPE_SECRET_KEY`             | Stripe Secret Key      | ✅ Erforderlich |
| `STRIPE_WEBHOOK_SECRET`         | Stripe Webhook Secret  | ✅ Erforderlich |
| `CRON_SECRET`                   | Secret für Cron-Jobs   | ✅ Erforderlich |

---

## ✅ Repository Security Checkliste

- [x] Branch Ruleset `Copilot_Rules` aktiv
- [x] Copilot Code Review aktiviert
- [x] CodeQL Code Scanning aktiviert
- [x] ESLint + PMD Analyse aktiviert
- [x] Pull Requests erforderlich
- [x] Force Push blockiert
- [x] Branch-Löschung blockiert
- [x] Lineare Historie erforderlich
- [x] **Bypass Actors konfiguriert** ✅
- [ ] **Target Branches korrigieren** (entferne falsche Bot-Einträge)
- [ ] **GPG-Signierung einrichten** (ERFORDERLICH für Pushes)

---

## 📊 Ruleset JSON Export

<details>
<summary>Klicken zum Anzeigen des vollständigen Ruleset-JSON</summary>

```json
{
  "id": 10913709,
  "name": "Copilot_Rules",
  "target": "branch",
  "source_type": "Repository",
  "source": "MyDispatch/mydispatch-v2-production",
  "enforcement": "active",
  "conditions": {
    "ref_name": {
      "exclude": [],
      "include": [
        "~DEFAULT_BRANCH",
        "refs/heads/github-actions[bot]",
        "refs/heads/dependabot[bot]",
        "~ALL"
      ]
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "copilot_code_review",
      "parameters": {
        "review_on_push": true,
        "review_draft_pull_requests": true
      }
    },
    {
      "type": "copilot_code_review_analysis_tools",
      "parameters": {
        "tools": [{ "name": "CodeQL" }, { "name": "ESLint" }, { "name": "PMD" }]
      }
    },
    {
      "type": "code_quality",
      "parameters": { "severity": "all" }
    },
    {
      "type": "code_scanning",
      "parameters": {
        "code_scanning_tools": [
          {
            "tool": "CodeQL",
            "security_alerts_threshold": "high_or_higher",
            "alerts_threshold": "errors"
          }
        ]
      }
    },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "required_reviewers": [],
        "require_code_owner_review": false,
        "require_last_push_approval": true,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["merge", "squash", "rebase"]
      }
    },
    { "type": "required_signatures" },
    { "type": "required_linear_history" },
    { "type": "update" },
    { "type": "creation" }
  ],
  "bypass_actors": [
    { "actor_type": "OrganizationAdmin", "bypass_mode": "always" },
    { "actor_type": "DeployKey", "bypass_mode": "always" },
    { "actor_id": 2, "actor_type": "RepositoryRole", "bypass_mode": "always" },
    { "actor_id": 4, "actor_type": "RepositoryRole", "bypass_mode": "always" },
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "always" },
    { "actor_id": 8329, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 13473, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 29110, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 34557, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 330661, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 353721, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 1143301, "actor_type": "Integration", "bypass_mode": "always" },
    { "actor_id": 1144995, "actor_type": "Integration", "bypass_mode": "always" }
  ]
}
```

</details>

---

## 🚨 Häufige Fehler beheben

### Error: "Commits must have verified signatures"

```bash
# Lösung 1: GPG einrichten (siehe oben)

# Lösung 2: Signierung im Ruleset deaktivieren
# Öffne: https://github.com/MyDispatch/mydispatch-v2-production/settings/rules/10913709
# Deaktiviere "Require signed commits"
```

### Error: "Changes must be made through a pull request"

```bash
# Das ist gewollt! Erstelle einen PR:
git checkout -b fix/mein-fix
git add .
git commit -m "fix: Beschreibung"
git push origin fix/mein-fix
gh pr create
```

### Error: "Waiting for Code Scanning results"

```bash
# CodeQL muss zuerst laufen. Warte auf den Workflow oder:
# 1. Gehe zu Actions → CodeQL → Run workflow
# 2. Oder füge github-actions[bot] zu Bypass Actors hinzu
```

---

## 🔄 Workflow für zukünftige Änderungen

Mit dem aktiven Ruleset ist der empfohlene Workflow:

```mermaid
graph LR
    A[Local Changes] --> B[Feature Branch]
    B --> C[Push to Origin]
    C --> D[Create PR]
    D --> E[Copilot Review]
    E --> F[CodeQL Scan]
    F --> G[Merge to Main]
    G --> H[Vercel Deploy]
```

1. **Lokale Änderungen** auf Feature-Branch committen
2. **Push** zum Feature-Branch (nicht main!)
3. **Pull Request** erstellen
4. **Copilot Code Review** automatisch
5. **CodeQL + ESLint** laufen automatisch
6. **Merge** nach Approval
7. **Vercel** deployed automatisch

---

## 📞 Support

Bei Problemen mit dem Ruleset:

- GitHub Docs: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- Copilot Code Review: https://docs.github.com/en/copilot/using-github-copilot/code-review/using-copilot-code-review
