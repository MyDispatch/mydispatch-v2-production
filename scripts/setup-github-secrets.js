#!/usr/bin/env node

/**
 * ===============================================
 * GitHub Secrets Configuration Helper
 * ===============================================
 *
 * Hilfsskript zur Verwaltung von GitHub Secrets
 * für Vercel Deployment und CI/CD
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const ROOT = process.cwd()

const REQUIRED_SECRETS = {
  VERCEL: {
    VERCEL_TOKEN: 'Vercel API Token (https://vercel.com/account/tokens)',
    VERCEL_ORG_ID: 'Vercel Organization ID',
    VERCEL_PROJECT_ID: 'Vercel Project ID',
  },
  SECURITY: {
    VERCEL_WEBHOOK_SECRET: 'Webhook Secret aus Vercel Dashboard',
    JWT_SECRET: 'Minimum 32 Zeichen, random string',
    ENCRYPTION_KEY: '32-char hex encryption key',
  },
  MONITORING: {
    DATADOG_API_KEY: '(Optional) Datadog API Key',
    SENTRY_DSN: '(Optional) Sentry Error Tracking',
  },
}

const LOG = {
  title: (msg) => console.log(`\n\n${'═'.repeat(70)}\n🔐 ${msg}\n${'═'.repeat(70)}`),
  section: (msg) => console.log(`\n\n🔧 ${msg}`),
  info: (msg) => console.log(`✅ ${msg}`),
  warn: (msg) => console.log(`⚠️  ${msg}`),
  error: (msg) => console.error(`❌ ${msg}`),
  item: (msg) => console.log(`   • ${msg}`),
}

function main() {
  console.clear()
  LOG.title('GitHub Secrets Configuration Guide')

  LOG.section('Erforderliche GitHub Secrets für Vercel Deployment')

  LOG.info('Folge diesen Schritten zum Hinzufügen von Secrets:')
  console.log(`
   1. Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions
   2. Klicke "New repository secret"
   3. Füge folgende Secrets hinzu:
  `)

  // Vercel Secrets
  LOG.section('1️⃣  VERCEL DEPLOYMENT SECRETS')
  Object.entries(REQUIRED_SECRETS.VERCEL).forEach(([key, description]) => {
    LOG.item(`${key}`)
    console.log(`      ${description}`)
  })

  console.log(`
   📖 Anleitung:
   1. Vercel Dashboard: https://vercel.com/account/tokens
   2. "Create Token" → Copy the token
   3. GitHub Secrets: VERCEL_TOKEN = <token>

   4. Vercel Dashboard: Settings → General
   5. Copy "Team ID" (falls vorhanden, sonst leer)
   6. GitHub Secrets: VERCEL_ORG_ID = <team-id>

   7. Vercel Project Settings: Copy "Project ID"
   8. GitHub Secrets: VERCEL_PROJECT_ID = <project-id>
  `)

  // Security Secrets
  LOG.section('2️⃣  SECURITY SECRETS')
  Object.entries(REQUIRED_SECRETS.SECURITY).forEach(([key, description]) => {
    LOG.item(`${key}`)
    console.log(`      ${description}`)
  })

  console.log(`
   📖 Anleitung:

   VERCEL_WEBHOOK_SECRET:
   1. Vercel Dashboard → Settings → Deployments → Webhooks
   2. Generiere neuen Secret oder kopiere bestehenden
   3. GitHub Secrets: VERCEL_WEBHOOK_SECRET = <secret>

   JWT_SECRET:
   1. Generiere random string: openssl rand -base64 32
   2. GitHub Secrets: JWT_SECRET = <generated>

   ENCRYPTION_KEY:
   1. Generiere hex string: openssl rand -hex 16
   2. GitHub Secrets: ENCRYPTION_KEY = <generated>
  `)

  // Optional Monitoring
  LOG.section('3️⃣  OPTIONAL - MONITORING SECRETS')
  Object.entries(REQUIRED_SECRETS.MONITORING).forEach(([key, description]) => {
    LOG.item(`${key}`)
    console.log(`      ${description}`)
  })

  console.log(`
   📖 Anleitung (Optional):

   DATADOG_API_KEY:
   1. Datadog Dashboard: Organization Settings → API Keys
   2. Create new API Key
   3. GitHub Secrets: DATADOG_API_KEY = <key>

   SENTRY_DSN:
   1. Sentry Project Settings: Copy DSN
   2. GitHub Secrets: SENTRY_DSN = <dsn>
  `)

  // CLI Helper
  LOG.section('Command-Line Alternative (mit GitHub CLI)')
  console.log(`
   Falls du GitHub CLI installiert hast (gh):

   # VERCEL Secrets
   gh secret set VERCEL_TOKEN --body "your-token"
   gh secret set VERCEL_ORG_ID --body "your-org-id"
   gh secret set VERCEL_PROJECT_ID --body "your-project-id"

   # Security Secrets
   gh secret set VERCEL_WEBHOOK_SECRET --body "your-webhook-secret"
   gh secret set JWT_SECRET --body "your-jwt-secret"
   gh secret set ENCRYPTION_KEY --body "your-encryption-key"

   # Optional
   gh secret set DATADOG_API_KEY --body "your-datadog-key" # Optional
   gh secret set SENTRY_DSN --body "your-sentry-dsn"        # Optional
  `)

  // Verification
  LOG.section('✅ Verification Checklist')
  console.log(`
   Nach dem Hinzufügen der Secrets:

   1. Gehe zu: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions
   2. Überprüfe, dass folgende Secrets vorhanden sind:
      ✅ VERCEL_TOKEN
      ✅ VERCEL_ORG_ID
      ✅ VERCEL_PROJECT_ID
      ✅ VERCEL_WEBHOOK_SECRET
      ✅ JWT_SECRET
      ✅ ENCRYPTION_KEY

   3. Versuche einen Test-Deployment:
      git push origin develop

   4. Überwache den Deployment in GitHub Actions:
      https://github.com/MyDispatch/mydispatch-v2-production/actions
  `)

  // Additional Info
  LOG.section('📚 Environment Variables in Vercel Dashboard')
  console.log(`
   Zusätzlich zu GitHub Secrets müssen folgende Variablen
   in Vercel Dashboard konfiguriert werden:

   1. Gehe zu: https://vercel.com/mydispatch/mydispatch-v2-production/settings/environment-variables
   2. Setze folgende Variables (mit Scopes: Production, Preview, Development):

      NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
      NEXT_PUBLIC_SUPABASE_ANON_KEY=<key>
      SUPABASE_SERVICE_ROLE_KEY=<key>

      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
      STRIPE_SECRET_KEY=sk_live_...
      STRIPE_WEBHOOK_SECRET=whsec_...

      RESEND_API_KEY=<key>

      RTC_STUN_SERVERS=stun:stun.l.google.com:19302,...
      RTC_TURN_SERVER=turn:openrelay.metered.ca:443
      RTC_TURN_USERNAME=openrelayproject
      RTC_TURN_CREDENTIAL=openrelayproject
  `)

  // Deployment Flow
  LOG.section('🚀 Deployment Flow nach Secrets Setup')
  console.log(`
   Automatisches Deployment:

   git push origin main
      ↓
   GitHub Actions: Validate
      ↓
   GitHub Actions: Deploy to Vercel (Production)
      ↓
   Vercel: Build & Deploy
      ↓
   GitHub Actions: Run Smoke Tests
      ↓
   GitHub Actions: Create GitHub Deployment
      ↓
   ✅ Live auf https://my-dispatch.de
  `)

  LOG.section('Troubleshooting')
  console.log(`
   Problem: "Secret not found" in GitHub Actions
   Lösung: Überprüfe Secret-Namen (case-sensitive!)

   Problem: Vercel Deployment schlägt fehl
   Lösung: Überprüfe VERCEL_TOKEN, ORG_ID, PROJECT_ID

   Problem: Webhook-Verifikation schlägt fehl
   Lösung: Stelle sicher, dass VERCEL_WEBHOOK_SECRET stimmt
           und nicht mehr hardcoded ist!

   Problem: Build schlägt lokal nicht fehl, aber in Vercel
   Lösung: Überprüfe Environment Variables in Vercel Dashboard
           (Scopes: Production, Preview, etc.)
  `)

  // Summary
  LOG.title('SUMMARY')
  console.log(`
   ✅ Schritt 1: Secrets zu GitHub hinzufügen
   ✅ Schritt 2: Environment Variables in Vercel Dashboard setzen
   ✅ Schritt 3: Test-Deployment mit: git push origin develop
   ✅ Schritt 4: Production Deployment mit: git push origin main

   Dokumentation: VERCEL_INTEGRATION_COMPLETE.md

  `)
}

main()
