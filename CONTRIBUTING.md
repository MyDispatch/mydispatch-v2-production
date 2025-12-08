# Contributing Guide

> Willkommen bei MyDispatch! 🚀

Vielen Dank für dein Interesse an der Mitarbeit am MyDispatch-Projekt. Diese Anleitung hilft dir beim Einstieg.

---

## 📋 Inhaltsverzeichnis

- [Code of Conduct](#code-of-conduct)
- [Entwicklungsumgebung](#entwicklungsumgebung)
- [Branching-Strategie](#branching-strategie)
- [Commit-Konventionen](#commit-konventionen)
- [Pull Request Prozess](#pull-request-prozess)
- [Code-Richtlinien](#code-richtlinien)
- [Testing](#testing)

---

## 📜 Code of Conduct

Wir erwarten von allen Mitwirkenden:

- Respektvoller und professioneller Umgang
- Konstruktives Feedback
- Fokus auf das Beste für das Projekt

---

## 🛠️ Entwicklungsumgebung

### Voraussetzungen

- **Node.js** 20+
- **pnpm** 10+
- **Git** 2.40+
- **VS Code** (empfohlen)

### Setup

```bash
# Repository klonen
git clone https://github.com/MyDispatch/mydispatch-v2-production.git
cd mydispatch-v2-production

# Dependencies installieren
pnpm install

# Umgebungsvariablen kopieren
cp .env.example .env.local
# Dann die Werte in .env.local eintragen

# Development Server starten
pnpm dev
```

### Empfohlene VS Code Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- GitHub Copilot
- TypeScript Hero

---

## 🌿 Branching-Strategie

### Branch-Typen

| Prefix      | Verwendung           | Beispiel                   |
| ----------- | -------------------- | -------------------------- |
| `feature/`  | Neue Features        | `feature/booking-calendar` |
| `fix/`      | Bug-Fixes            | `fix/login-redirect`       |
| `hotfix/`   | Kritische Prod-Fixes | `hotfix/payment-crash`     |
| `docs/`     | Dokumentation        | `docs/api-reference`       |
| `refactor/` | Code-Refactoring     | `refactor/auth-module`     |
| `chore/`    | Wartungsarbeiten     | `chore/update-deps`        |

### Workflow

```mermaid
graph LR
    A[main] --> B[feature/xyz]
    B --> C[Pull Request]
    C --> D[Review + CI]
    D --> E[Merge to main]
    E --> F[Vercel Deploy]
```

1. Branch von `main` erstellen
2. Änderungen entwickeln
3. Pull Request öffnen
4. Review abwarten
5. Nach Approval mergen

---

## 📝 Commit-Konventionen

Wir folgen [Conventional Commits](https://www.conventionalcommits.org/):

### Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

| Type       | Beschreibung                    |
| ---------- | ------------------------------- |
| `feat`     | Neue Funktion                   |
| `fix`      | Bug-Fix                         |
| `docs`     | Dokumentation                   |
| `style`    | Formatierung (kein Code-Change) |
| `refactor` | Code-Refactoring                |
| `test`     | Tests hinzufügen/ändern         |
| `chore`    | Wartung, Dependencies           |
| `perf`     | Performance-Verbesserung        |
| `ci`       | CI/CD Änderungen                |

### Beispiele

```bash
feat(bookings): add calendar view for dispatchers
fix(auth): resolve session timeout on mobile
docs(readme): update installation instructions
chore(deps): update @supabase/supabase-js to v2.45
```

### ⚠️ Signierte Commits (ERFORDERLICH)

Das Repository erfordert signierte Commits:

```bash
# GPG-Key einrichten
gpg --full-generate-key

# Git konfigurieren
git config --global user.signingkey YOUR_KEY_ID
git config --global commit.gpgsign true

# Signiert committen
git commit -S -m "feat: neue Funktion"
```

---

## 🔄 Pull Request Prozess

### 1. PR erstellen

```bash
# Feature-Branch pushen
git push origin feature/mein-feature

# PR via CLI erstellen
gh pr create --title "feat: Beschreibung" --body "Details..."
```

### 2. Automatische Checks

Folgende Checks laufen automatisch:

- ✅ **Lint & Type Check** - ESLint + TypeScript
- ✅ **Build** - Next.js Build Test
- ✅ **Tests** - Unit Tests
- ✅ **Security** - Dependency Audit
- ✅ **CodeQL** - Sicherheitsanalyse
- ✅ **Copilot Review** - AI Code Review

### 3. Review

- Mindestens **Copilot Code Review** erforderlich
- Konstruktives Feedback geben/annehmen
- Alle Review-Threads auflösen

### 4. Merge

- **Squash and Merge** bevorzugt (saubere Historie)
- PR-Titel wird zum Commit-Message

### PR-Template

```markdown
## Beschreibung

Kurze Beschreibung der Änderungen.

## Änderungstyp

- [ ] 🐛 Bug-Fix
- [ ] ✨ Neues Feature
- [ ] 📝 Dokumentation
- [ ] ♻️ Refactoring
- [ ] 🔧 Konfiguration

## Checkliste

- [ ] Code folgt den Projektrichtlinien
- [ ] Selbst-Review durchgeführt
- [ ] Tests hinzugefügt/aktualisiert
- [ ] Dokumentation aktualisiert
```

---

## 💻 Code-Richtlinien

### TypeScript

```typescript
// ✅ Gut: Typisierung
interface BookingProps {
  id: string
  status: 'pending' | 'confirmed' | 'completed'
  customer: Customer
}

// ❌ Schlecht: any vermeiden
function handleData(data: any) { ... }
```

### React Komponenten

```tsx
// ✅ Gut: "use client" für interaktive Komponenten
'use client'

import { useState } from 'react'

interface ButtonProps {
  label: string
  onClick: () => void
}

export function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>
}
```

### Imports

```typescript
// ✅ Gut: Alias verwenden
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

// ❌ Schlecht: Relative Pfade
import { Button } from '../../../components/ui/button'
```

### Supabase Clients

```typescript
// Server-Komponenten
import { createClient } from '@/lib/supabase/server'

// Client-Komponenten
import { createClient } from '@/lib/supabase/client'
```

### Deutsche Sprache

UI-Texte auf Deutsch:

```typescript
const statusLabels = {
  pending: 'Ausstehend',
  confirmed: 'Bestätigt',
  completed: 'Abgeschlossen',
}
```

---

## 🧪 Testing

### Unit Tests

```bash
# Alle Tests ausführen
pnpm test

# Watch-Modus
pnpm test --watch

# Coverage
pnpm test --coverage
```

### E2E Tests (Playwright)

```bash
# Alle E2E Tests
pnpm test:e2e

# UI-Modus
pnpm test:e2e --ui

# Bestimmte Datei
pnpm test:e2e e2e/auth.spec.ts
```

### Test-Dateien

```
e2e/
├── auth.spec.ts       # Auth-Tests
├── bookings.spec.ts   # Buchungs-Tests
├── dashboard.spec.ts  # Dashboard-Tests
└── team-management.spec.ts
```

---

## 📁 Wichtige Dateien

| Datei                                | Beschreibung           |
| ------------------------------------ | ---------------------- |
| `.github/copilot-instructions.md`    | Copilot-Kontext        |
| `docs/AI_AGENT_MANDATORY_CONTEXT.md` | AI-Agent Dokumentation |
| `.github/SECURITY_CONFIGURATION.md`  | Ruleset-Dokumentation  |
| `.github/CI_CD_DOCUMENTATION.md`     | CI/CD-Dokumentation    |

---

## ❓ Hilfe

Bei Fragen:

- 📖 Dokumentation in `/docs` lesen
- 🐛 Issue erstellen
- 💬 Team kontaktieren

---

**Danke für deinen Beitrag!** 🙏
