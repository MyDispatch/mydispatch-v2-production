# MyDispatch - Professionelle Fuhrpark- und Auftragsverwaltung

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://my-dispatch.de)
[![CI/CD](https://img.shields.io/github/actions/workflow/status/MyDispatch/mydispatch-v2-production/ci-cd.yml?style=for-the-badge&logo=github-actions&label=CI/CD)](https://github.com/MyDispatch/mydispatch-v2-production/actions)
[![Security](https://img.shields.io/github/actions/workflow/status/MyDispatch/mydispatch-v2-production/security.yml?style=for-the-badge&logo=github-actions&label=Security)](https://github.com/MyDispatch/mydispatch-v2-production/actions)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://typescriptlang.org)

## 🚀 Überblick

**MyDispatch** ist eine vollumfängliche **deutschsprachige SaaS-Plattform** für Personenbeförderungsunternehmen (Taxi, Mietwagen, Chauffeur).

**Produktions-URL:** [https://my-dispatch.de](https://my-dispatch.de)

### Features

- **📋 Auftragsverwaltung** - Erstellen, verwalten und verfolgen Sie Fahraufträge
- **👤 Kundenportal** - Self-Service für Ihre Kunden
- **🚗 Fahrerportal** - Mobile-optimierte Ansicht für Fahrer
- **🚐 Flottenverwaltung** - Fahrer und Fahrzeuge organisieren
- **💰 Finanzmodul** - Rechnungen, Angebote und Kassenbuch
- **🏢 Partner-System** - White-Label Landingpages für Mandanten
- **🤖 KI-Assistent** - Intelligente Auftragsbearbeitung

## 🏗️ Architektur

```
├── app/                    # Next.js App Router Pages
│   ├── api/               # API Routes (AI, Billing, Webhooks, Cron)
│   ├── dashboard/         # Hauptdashboard
│   ├── auftraege/         # Auftragsverwaltung
│   ├── finanzen/          # Finanzen (Rechnungen, Angebote, Kassenbuch)
│   ├── fleet/             # Flottenverwaltung
│   ├── kunden/            # Kundenverwaltung
│   ├── auth/              # Authentifizierung
│   └── c/[company]/       # Dynamische Mandanten-Landingpages
├── components/            # React Komponenten
│   ├── design-system/     # Wiederverwendbare UI-Komponenten
│   ├── bookings/          # Auftrags-Komponenten
│   ├── finanzen/          # Finanz-Komponenten
│   ├── layout/            # Layout-Komponenten (Sidebar, Header)
│   └── ui/                # shadcn/ui Basis-Komponenten
├── lib/                   # Utilities und Services
│   ├── supabase/          # Supabase Client
│   ├── ai/                # AI-Konfiguration
│   └── stripe/            # Stripe-Integration
├── hooks/                 # Custom React Hooks
├── e2e/                   # Playwright E2E Tests
└── .github/               # CI/CD Workflows
```

## 🛠️ Tech Stack

| Kategorie      | Technologie                        |
| -------------- | ---------------------------------- |
| **Framework**  | Next.js 16 (App Router, Turbopack) |
| **Sprache**    | TypeScript 5                       |
| **Styling**    | Tailwind CSS 4                     |
| **UI**         | shadcn/ui + Radix UI               |
| **Auth & DB**  | Supabase (PostgreSQL)              |
| **Payments**   | Stripe                             |
| **AI**         | OpenAI GPT-4o-mini                 |
| **Deployment** | Vercel                             |
| **CI/CD**      | GitHub Actions                     |

## 📦 Installation

```bash
# Repository klonen
git clone https://github.com/MyDispatch/mydispatch-v2-production.git
cd mydispatch-v2-production

# Dependencies installieren
pnpm install

# Development Server starten
pnpm dev

# Production Build
pnpm build
```

## 🔐 Umgebungsvariablen

Erstellen Sie eine `.env.local` Datei (siehe [.env.example](.env.example)):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
STRIPE_SECRET_KEY=your-stripe-key
STRIPE_WEBHOOK_SECRET=your-webhook-secret

# AI
OPENAI_API_KEY=your-openai-key

# Cron Jobs
CRON_SECRET=your-cron-secret
```

## 🔄 CI/CD Pipeline

Automatisierte Workflows für Qualitätssicherung:

| Workflow           | Beschreibung                          | Trigger          |
| ------------------ | ------------------------------------- | ---------------- |
| **CI/CD**          | Build, Test, Deploy                   | Push/PR          |
| **Security**       | CodeQL, Dependency Audit, Secret Scan | Push/PR/Weekly   |
| **Auto-Fix**       | Automatische Lint/Format Fixes        | Täglich 3:00 UTC |
| **Copilot Review** | AI-gestütztes Code Review             | PR               |

📚 **Vollständige Dokumentation:** [.github/CI_CD_DOCUMENTATION.md](.github/CI_CD_DOCUMENTATION.md)

## 🛡️ Sicherheit

- ✅ **Copilot Code Review** aktiviert
- ✅ **CodeQL** Sicherheitsanalyse
- ✅ **TruffleHog** Secret Scanning
- ✅ **Dependabot** Dependency Updates
- ✅ **Branch Protection** mit Signatur-Pflicht

📚 **Security Konfiguration:** [.github/SECURITY_CONFIGURATION.md](.github/SECURITY_CONFIGURATION.md)

## 🧪 Testing

```bash
# Unit Tests
pnpm test

# E2E Tests (Playwright)
pnpm test:e2e

# Type Check
pnpm type-check

# Lint
pnpm lint
```

## 📊 AI Context (Repomix)

Für AI-Agenten steht ein vorkonfigurierter Kontext bereit:

```bash
# Generiere AI-Kontext
npx repomix

# Output: repomix-output.txt (~60k tokens)
```

## 🤝 Contributing

Siehe [CONTRIBUTING.md](CONTRIBUTING.md) für Entwicklungsrichtlinien.

### Quick Start für Entwickler

1. Fork erstellen
2. Feature-Branch: `git checkout -b feature/mein-feature`
3. Änderungen committen: `git commit -m "feat: Beschreibung"`
4. Push: `git push origin feature/mein-feature`
5. Pull Request erstellen

## 📄 Lizenz

Proprietär - © 2025 MyDispatch. Alle Rechte vorbehalten.

---

**Kontakt:** [support@my-dispatch.de](mailto:support@my-dispatch.de)  
**Dokumentation:** [docs.my-dispatch.de](https://docs.my-dispatch.de) _(in Vorbereitung)_
