#!/usr/bin/env node

/**
 * =============================================
 * MyDispatch Configuration Validator
 * =============================================
 * Prüft alle Environment-Variablen und API-Keys
 * Usage: node scripts/validate-config.js
 */

const fs = require('fs')
const path = require('path')

// Console colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

// Required Environment Variables
const REQUIRED_VARS = {
  critical: [
    { name: 'NEXT_PUBLIC_SUPABASE_URL', pattern: /^https:\/\/[a-z]+\.supabase\.co$/ },
    { name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', pattern: /^eyJ/ },
    { name: 'SUPABASE_SERVICE_ROLE_KEY', pattern: /^eyJ/ },
  ],
  stripe: [
    { name: 'STRIPE_SECRET_KEY', pattern: /^sk_(live|test)_/ },
    { name: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', pattern: /^pk_(live|test)_/ },
    { name: 'STRIPE_WEBHOOK_SECRET', pattern: /^whsec_/ },
  ],
  optional: [
    { name: 'HUGGINGFACE_API_KEY', pattern: /^hf_/ },
    { name: 'CLOUDFLARE_AI_GATEWAY_KEY', pattern: /^vck_/ },
    { name: 'GOOGLE_MAPS_API_KEY', pattern: /^AIza/ },
  ],
}

// Check environment variable
function checkVar(varDef, env) {
  const value = env[varDef.name]

  if (!value) {
    return { status: 'missing', message: 'Nicht gesetzt' }
  }

  if (value.includes('placeholder') || value.includes('...')) {
    return { status: 'placeholder', message: 'Placeholder-Wert' }
  }

  if (varDef.pattern && !varDef.pattern.test(value)) {
    return { status: 'invalid', message: 'Ungültiges Format' }
  }

  // Check for test vs live mode
  if (varDef.name.includes('STRIPE')) {
    const isTest = value.includes('_test_')
    const isLive = value.includes('_live_')
    if (isTest) {
      return { status: 'test', message: 'TEST MODE' }
    }
    if (isLive) {
      return { status: 'live', message: 'LIVE MODE' }
    }
  }

  return { status: 'ok', message: 'Konfiguriert' }
}

// Load .env.local file
function loadEnvFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8')

    // Remove BOM if present
    if (content.charCodeAt(0) === 0xfeff) {
      content = content.slice(1)
    }

    const env = {}

    content.split(/\r?\n/).forEach((line) => {
      // Skip comments and empty lines
      line = line.trim()
      if (!line || line.startsWith('#')) return

      const equalIndex = line.indexOf('=')
      if (equalIndex > 0) {
        const key = line.substring(0, equalIndex).trim()
        let value = line.substring(equalIndex + 1).trim()
        // Remove quotes
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1)
        }
        env[key] = value
      }
    })

    return env
  } catch (error) {
    console.error('Error loading env file:', error.message)
    return null
  }
}

// Main validation
function validateConfiguration() {
  log('\n╔══════════════════════════════════════════════════╗', 'cyan')
  log('║     MyDispatch Configuration Validator           ║', 'cyan')
  log('╚══════════════════════════════════════════════════╝\n', 'cyan')

  const envPath = path.join(process.cwd(), '.env.local')
  const env = loadEnvFile(envPath)

  if (!env) {
    log('❌ .env.local nicht gefunden!', 'red')
    log('   Erstelle eine mit: cp .env.example .env.local', 'yellow')
    process.exit(1)
  }

  log('📁 Datei: .env.local\n', 'blue')

  let criticalOk = true
  let stripeOk = true
  let hasWarnings = false

  // Check critical vars
  log('🔐 KRITISCHE VARIABLEN:', 'bright')
  REQUIRED_VARS.critical.forEach((varDef) => {
    const result = checkVar(varDef, env)
    const icon = result.status === 'ok' ? '✅' : result.status === 'missing' ? '❌' : '⚠️'
    const color = result.status === 'ok' ? 'green' : result.status === 'missing' ? 'red' : 'yellow'

    if (result.status !== 'ok') criticalOk = false
    log(`   ${icon} ${varDef.name}: ${result.message}`, color)
  })

  // Check Stripe vars
  log('\n💳 STRIPE VARIABLEN:', 'bright')
  let stripeMode = null
  REQUIRED_VARS.stripe.forEach((varDef) => {
    const result = checkVar(varDef, env)
    const icon = ['ok', 'live', 'test'].includes(result.status)
      ? '✅'
      : result.status === 'missing'
      ? '❌'
      : '⚠️'
    let color = 'green'

    if (result.status === 'missing') {
      color = 'red'
      stripeOk = false
    } else if (result.status === 'placeholder') {
      color = 'yellow'
      hasWarnings = true
    } else if (result.status === 'test') {
      color = 'yellow'
      stripeMode = stripeMode || 'test'
    } else if (result.status === 'live') {
      stripeMode = 'live'
    }

    log(`   ${icon} ${varDef.name}: ${result.message}`, color)
  })

  if (stripeMode) {
    log(
      `\n   📌 Stripe Modus: ${stripeMode.toUpperCase()}`,
      stripeMode === 'live' ? 'green' : 'yellow'
    )
  }

  // Check optional vars
  log('\n🔧 OPTIONALE VARIABLEN:', 'bright')
  REQUIRED_VARS.optional.forEach((varDef) => {
    const result = checkVar(varDef, env)
    const icon = result.status === 'ok' ? '✅' : '⭕'
    const color = result.status === 'ok' ? 'green' : 'blue'
    log(`   ${icon} ${varDef.name}: ${result.message}`, color)
  })

  // Summary
  log('\n╔══════════════════════════════════════════════════╗', 'cyan')
  log('║                    ZUSAMMENFASSUNG               ║', 'cyan')
  log('╚══════════════════════════════════════════════════╝\n', 'cyan')

  if (criticalOk && stripeOk && !hasWarnings) {
    log('✅ Alle Konfigurationen sind vollständig!', 'green')
    log('   → Bereit für Deployment\n', 'green')
    return 0
  } else if (criticalOk) {
    log('⚠️  Kritische Variablen OK, aber Warnungen vorhanden', 'yellow')

    if (!stripeOk || hasWarnings) {
      log('   → Stripe Keys müssen für Production konfiguriert werden', 'yellow')
      log('   → Holen Sie die echten Keys aus dem Stripe Dashboard\n', 'yellow')
    }

    return 0
  } else {
    log('❌ Kritische Konfigurationsfehler gefunden!', 'red')
    log('   → Prüfen Sie die fehlenden Variablen\n', 'red')
    return 1
  }
}

// Stripe Products Validator
function validateStripeProducts() {
  log('\n💳 STRIPE PRODUKTE VALIDIERUNG:', 'bright')

  try {
    const productsPath = path.join(process.cwd(), 'lib', 'stripe-products.ts')
    const content = fs.readFileSync(productsPath, 'utf8')

    const priceIds = content.match(/price_[A-Za-z0-9]+/g) || []
    const productIds = content.match(/prod_[A-Za-z0-9]+/g) || []

    log(`   ✅ Produkte gefunden: ${productIds.length}`, 'green')
    log(`   ✅ Preise gefunden: ${priceIds.length}`, 'green')

    // List products
    log('\n   📦 Produkt-IDs:', 'blue')
    productIds.forEach((id) => log(`      - ${id}`, 'blue'))

    log('\n   💰 Preis-IDs:', 'blue')
    priceIds.forEach((id) => log(`      - ${id}`, 'blue'))
  } catch (error) {
    log(`   ⚠️  Konnte stripe-products.ts nicht lesen: ${error.message}`, 'yellow')
  }
}

// Run validation
const exitCode = validateConfiguration()
validateStripeProducts()

log('\n───────────────────────────────────────────────────', 'cyan')
log('📝 Dokumentation: docs/PRODUCTION_SECRETS.md', 'blue')
log('📝 GitHub Secrets: GITHUB_SECRETS_SETUP.md', 'blue')
log('───────────────────────────────────────────────────\n', 'cyan')

process.exit(exitCode)
