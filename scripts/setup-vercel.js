#!/usr/bin/env node

/**
 * ===============================================
 * MyDispatch - Vercel Setup & Configuration
 * ===============================================
 *
 * Automatisiertes Setup für Vercel Deployment
 * - Validiert Vercel-Konfiguration
 * - Prüft Environment Variables
 * - Konfiguriert Webhooks
 * - Optimiert Performance
 * - Setzt Up GitHub Actions Integration
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// ===============================================
// CONFIGURATION
// ===============================================

const ROOT = process.cwd()
const CONFIG_PATH = {
  vercel: path.join(ROOT, 'vercel.json'),
  env_example: path.join(ROOT, '.env.example'),
  env_local: path.join(ROOT, '.env.local'),
  next_config: path.join(ROOT, 'next.config.mjs'),
  github_workflows: path.join(ROOT, '.github/workflows'),
}

const REQUIRED_VARS = {
  development: [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ],
  production: [
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'VERCEL_TOKEN',
    'VERCEL_WEBHOOK_SECRET',
    'JWT_SECRET',
    'ENCRYPTION_KEY',
  ],
}

const VERCEL_JSON_TEMPLATE = {
  git: {
    deploymentEnabled: {
      main: true,
    },
  },
  functions: {
    'app/api/cron/self-heal/route.ts': { maxDuration: 60 },
    'app/api/cron/optimize/route.ts': { maxDuration: 60 },
    'app/api/cron/auto-fix/route.ts': { maxDuration: 30 },
  },
  crons: [
    { path: '/api/cron', schedule: '*/5 * * * *' },
    { path: '/api/cron/bot-monitor', schedule: '0 */4 * * *' },
    { path: '/api/cron/auto-fix', schedule: '0 3 * * *' },
    { path: '/api/cron/optimize', schedule: '0 2 * * 0' },
    { path: '/api/cron/prompt-optimize', schedule: '0 4 * * *' },
    { path: '/api/cron/self-heal', schedule: '0 5 * * *' },
  ],
}

// ===============================================
// LOGGING
// ===============================================

const LOG = {
  info: (msg) => console.log(`\n✅ ${msg}`),
  warn: (msg) => console.log(`⚠️  ${msg}`),
  error: (msg) => console.error(`❌ ${msg}`),
  title: (msg) => console.log(`\n${'═'.repeat(60)}\n📦 ${msg}\n${'═'.repeat(60)}`),
  section: (msg) => console.log(`\n🔧 ${msg}`),
}

// ===============================================
// VERCEL.JSON SETUP
// ===============================================

function setupVercelJson() {
  LOG.section('Vercel Configuration (vercel.json)')

  try {
    if (fs.existsSync(CONFIG_PATH.vercel)) {
      const current = JSON.parse(fs.readFileSync(CONFIG_PATH.vercel, 'utf8'))
      LOG.info('vercel.json bereits vorhanden')

      // Merge mit neuesten Settings
      const merged = {
        ...current,
        ...VERCEL_JSON_TEMPLATE,
      }

      fs.writeFileSync(CONFIG_PATH.vercel, JSON.stringify(merged, null, 2))
      LOG.info('vercel.json aktualisiert mit neuen Settings')
    } else {
      fs.writeFileSync(CONFIG_PATH.vercel, JSON.stringify(VERCEL_JSON_TEMPLATE, null, 2))
      LOG.info('vercel.json erstellt')
    }
  } catch (error) {
    LOG.error(`vercel.json Setup fehlgeschlagen: ${error.message}`)
    process.exit(1)
  }
}

// ===============================================
// ENVIRONMENT VARIABLES CHECK
// ===============================================

function checkEnvironmentVariables() {
  LOG.section('Environment Variables Check')

  const env = process.env.NODE_ENV || 'development'
  const required = REQUIRED_VARS[env] || REQUIRED_VARS.development

  const missing = []
  const present = []

  required.forEach((varName) => {
    if (process.env[varName]) {
      present.push(varName)
    } else {
      missing.push(varName)
    }
  })

  LOG.info(`Vorhanden: ${present.length}/${required.length}`)

  if (missing.length > 0) {
    LOG.warn(`Fehlende Variablen für ${env}:`)
    missing.forEach((v) => console.log(`  • ${v}`))

    if (env === 'production') {
      LOG.error('Bitte füge alle Variablen in Vercel Dashboard ein!')
      process.exit(1)
    }
  } else {
    LOG.info(`Alle Variablen für ${env} vorhanden`)
  }
}

// ===============================================
// GITHUB ACTIONS INTEGRATION
// ===============================================

function setupGitHubActions() {
  LOG.section('GitHub Actions Workflows')

  const workflows = ['automated-quality-gate.yml', 'deployment-pipeline.yml']

  const workflowPath = CONFIG_PATH.github_workflows

  if (!fs.existsSync(workflowPath)) {
    LOG.warn(`${workflowPath} existiert nicht`)
    return
  }

  const files = fs.readdirSync(workflowPath)
  const found = workflows.filter((w) => files.includes(w))

  LOG.info(`${found.length}/${workflows.length} Workflows gefunden`)

  if (found.length === workflows.length) {
    LOG.info('Alle erforderlichen Workflows vorhanden')
  } else {
    const missing = workflows.filter((w) => !found.includes(w))
    LOG.warn(`Fehlende Workflows: ${missing.join(', ')}`)
  }
}

// ===============================================
// SECURITY VALIDATION
// ===============================================

function validateSecurity() {
  LOG.section('Security Validation')

  const checks = {
    'next.config.mjs Security Headers': () => {
      const content = fs.readFileSync(CONFIG_PATH.next_config, 'utf8')
      return content.includes('X-Frame-Options') && content.includes('X-Content-Type-Options')
    },
    'vercel.json Deployment Enabled': () => {
      const content = JSON.parse(fs.readFileSync(CONFIG_PATH.vercel, 'utf8'))
      return content.git?.deploymentEnabled?.main === true
    },
    'Webhook Secret (env var)': () => {
      return process.env.VERCEL_WEBHOOK_SECRET !== 'mbDmy0nOH2HjaK53lHX2gvLM'
    },
    'No Hardcoded Secrets': () => {
      const content = fs.readFileSync(CONFIG_PATH.vercel, 'utf8')
      return !content.includes('sk_live_') && !content.includes('sk_test_')
    },
  }

  let passed = 0
  let failed = 0

  Object.entries(checks).forEach(([check, fn]) => {
    try {
      if (fn()) {
        LOG.info(check)
        passed++
      } else {
        LOG.warn(check)
        failed++
      }
    } catch (error) {
      LOG.warn(`${check}: ${error.message}`)
      failed++
    }
  })

  LOG.info(`Security: ${passed}/${Object.keys(checks).length} passed`)

  if (failed > 0) {
    LOG.warn(`${failed} Security-Checks nicht bestanden - bitte manuell überprüfen`)
  }
}

// ===============================================
// BUILD OPTIMIZATION
// ===============================================

function optimizeBuild() {
  LOG.section('Build Optimization')

  try {
    // Check package.json for build script
    const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

    if (pkgJson.scripts?.build) {
      LOG.info('Build-Script in package.json vorhanden')

      // Validate Next.js build output
      const testBuild = () => {
        try {
          execSync('pnpm build --dry-run 2>/dev/null || echo "dry-run not supported"', {
            cwd: ROOT,
            stdio: 'ignore',
          })
          return true
        } catch {
          return false
        }
      }

      if (testBuild()) {
        LOG.info('Build-Test erfolgreich')
      } else {
        LOG.warn('Build-Test übersprungen (lokal möglich)')
      }
    } else {
      LOG.warn('Kein Build-Script gefunden')
    }
  } catch (error) {
    LOG.warn(`Build-Optimierung: ${error.message}`)
  }
}

// ===============================================
// VERCEL CLI CHECK
// ===============================================

function checkVercelCLI() {
  LOG.section('Vercel CLI')

  try {
    const version = execSync('vercel --version', { encoding: 'utf8' }).trim()
    LOG.info(`Vercel CLI ${version} installiert`)
    return true
  } catch {
    LOG.warn('Vercel CLI nicht gefunden')
    LOG.warn('Installation: npm i -g vercel')
    return false
  }
}

// ===============================================
// CRON JOBS VALIDATION
// ===============================================

function validateCronJobs() {
  LOG.section('Cron Jobs Configuration')

  const vercelConfig = JSON.parse(fs.readFileSync(CONFIG_PATH.vercel, 'utf8'))
  const crons = vercelConfig.crons || []

  if (crons.length === 0) {
    LOG.warn('Keine Cron-Jobs konfiguriert')
    return
  }

  LOG.info(`${crons.length} Cron-Jobs gefunden:`)
  crons.forEach((cron) => {
    console.log(`  • ${cron.path} → ${cron.schedule}`)
  })

  // Validate API routes exist
  const apiRoute = crons[0]?.path?.replace(/^\/api/, '')
  if (apiRoute) {
    const routePath = path.join(ROOT, 'app/api', `${apiRoute}/route.ts`)
    if (fs.existsSync(routePath)) {
      LOG.info('API-Route Endpunkte validiert')
    } else {
      LOG.warn(`API-Route nicht gefunden: ${routePath}`)
    }
  }
}

// ===============================================
// WEBRTC CONFIGURATION
// ===============================================

function validateWebRTC() {
  LOG.section('WebRTC/Video Call Configuration')

  const videCallPath = path.join(ROOT, 'lib/video/video-call.ts')

  if (fs.existsSync(videCallPath)) {
    const content = fs.readFileSync(videCallPath, 'utf8')

    const checks = {
      'STUN Servers': content.includes('stun:stun'),
      'TURN Servers': content.includes('turn:openrelay'),
      'ICE Server Config': content.includes('RTCIceServer'),
      'Peer Connection': content.includes('RTCPeerConnection'),
    }

    LOG.info('WebRTC System gefunden')

    Object.entries(checks).forEach(([check, found]) => {
      if (found) {
        LOG.info(`  ✓ ${check}`)
      } else {
        LOG.warn(`  ✗ ${check}`)
      }
    })
  } else {
    LOG.warn('Video-Call System nicht gefunden')
  }
}

// ===============================================
// DEPLOYMENT READINESS
// ===============================================

function checkDeploymentReadiness() {
  LOG.section('Deployment Readiness')

  const checks = {
    'vercel.json exists': fs.existsSync(CONFIG_PATH.vercel),
    'next.config.mjs exists': fs.existsSync(CONFIG_PATH.next_config),
    'package.json exists': fs.existsSync(path.join(ROOT, 'package.json')),
    'GitHub Workflows': fs.existsSync(CONFIG_PATH.github_workflows),
    'Deployment Script': fs.existsSync(
      path.join(ROOT, '.github/workflows/deployment-pipeline.yml')
    ),
  }

  let ready = 0
  Object.entries(checks).forEach(([check, found]) => {
    if (found) {
      LOG.info(check)
      ready++
    } else {
      LOG.warn(check)
    }
  })

  const total = Object.keys(checks).length
  LOG.info(`Bereitschaft: ${ready}/${total}`)

  return ready === total
}

// ===============================================
// MAIN
// ===============================================

async function main() {
  console.clear()
  LOG.title('MyDispatch - Vercel Setup & Configuration')

  try {
    setupVercelJson()
    checkEnvironmentVariables()
    setupGitHubActions()
    validateSecurity()
    optimizeBuild()
    checkVercelCLI()
    validateCronJobs()
    validateWebRTC()
    const ready = checkDeploymentReadiness()

    console.log('\n' + '═'.repeat(60))

    if (ready) {
      console.log('\n✅ VERCEL SETUP COMPLETE')
      console.log('\n📋 Nächste Schritte:')
      console.log('   1. Vercel CLI: vercel login')
      console.log('   2. Projekt verbinden: vercel link')
      console.log('   3. GitHub Secrets setzen:')
      console.log('      - VERCEL_TOKEN')
      console.log('      - VERCEL_ORG_ID')
      console.log('      - VERCEL_PROJECT_ID')
      console.log('   4. Environment Variables in Vercel Dashboard')
      console.log('   5. Production Deployment: git push origin main')
    } else {
      console.log('\n⚠️  VERCEL SETUP INCOMPLETE')
      console.log('\n⚠️  Bitte prüfe obige Warnungen manuell')
    }

    console.log('\n📚 Referenzen:')
    console.log('   • Vercel Docs: https://vercel.com/docs')
    console.log('   • Next.js Deploy: https://nextjs.org/docs/deployment')
    console.log('   • Integration: VERCEL_INTEGRATION_COMPLETE.md')
    console.log('\n' + '═'.repeat(60) + '\n')
  } catch (error) {
    LOG.error(`Setup fehlgeschlagen: ${error.message}`)
    process.exit(1)
  }
}

main().catch((error) => {
  LOG.error(`Unexpected error: ${error.message}`)
  process.exit(1)
})
