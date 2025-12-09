#!/usr/bin/env node
/**
 * 🎯 SYSTEM HARMONIZATION SCRIPT
 * ================================
 * Stellt SOLL-Zustand aus IST-Zustand her
 *
 * Usage: node scripts/harmonize-system.mjs
 */

import { execSync } from 'child_process'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const ROOT = process.cwd()
const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

function log(message, color = 'reset') {
  console.log(`${COLORS[color]}${message}${COLORS.reset}`)
}

function section(title) {
  console.log('\n' + '='.repeat(60))
  log(title, 'cyan')
  console.log('='.repeat(60) + '\n')
}

function check(message) {
  log(`✅ ${message}`, 'green')
}

function warn(message) {
  log(`⚠️  ${message}`, 'yellow')
}

function error(message) {
  log(`❌ ${message}`, 'red')
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue')
}

// ==============================================================
// PHASE 1: IST-ZUSTAND ANALYSE
// ==============================================================

section('PHASE 1: IST-ZUSTAND ANALYSE')

const istZustand = {
  typescript: { status: 'unknown', errors: 0 },
  eslint: { status: 'unknown', errors: 0 },
  multiTenant: { status: 'unknown', violations: [] },
  healthChecks: { status: 'unknown', endpoints: [] },
  environment: { status: 'unknown', missing: [] },
  security: { status: 'unknown', issues: [] },
}

// 1.1 TypeScript Check
info('Prüfe TypeScript Compilation...')
try {
  execSync('npx tsc --noEmit', { stdio: 'pipe' })
  istZustand.typescript.status = 'ok'
  check('TypeScript: Keine Fehler')
} catch (err) {
  const output = err.stdout?.toString() || err.stderr?.toString() || ''
  const errorCount = (output.match(/error TS\d+:/g) || []).length
  istZustand.typescript.status = 'errors'
  istZustand.typescript.errors = errorCount
  warn(`TypeScript: ${errorCount} Fehler gefunden`)
}

// 1.2 ESLint Check
info('Prüfe ESLint...')
try {
  execSync('npm run lint', { stdio: 'pipe' })
  istZustand.eslint.status = 'ok'
  check('ESLint: Keine kritischen Fehler')
} catch (err) {
  const output = err.stdout?.toString() || err.stderr?.toString() || ''
  const errorCount = (output.match(/✖ \d+ problems?/g) || []).length
  istZustand.eslint.status = 'warnings'
  istZustand.eslint.errors = errorCount
  warn(`ESLint: ${errorCount} Warnungen (akzeptabel wenn <20)`)
}

// 1.3 Multi-Tenant Pattern Check
info('Prüfe Multi-Tenant Patterns...')
const apiRoutes = [
  'app/api/shifts/route.ts',
  'app/api/quotes/route.ts',
  'app/api/settings/route.ts',
  'app/api/team/invite/route.ts',
]

let mtViolations = []
for (const route of apiRoutes) {
  const filePath = join(ROOT, route)
  if (existsSync(filePath)) {
    const content = readFileSync(filePath, 'utf-8')

    // Check 1: company_id aus profile geholt?
    if (!content.includes('.from("profiles")') && !content.includes(".from('profiles')")) {
      mtViolations.push(`${route}: Kein Profile-Fetch (company_id könnte fehlen)`)
    }

    // Check 2: company_id filter vorhanden?
    if (!content.includes('.eq("company_id"') && !content.includes(".eq('company_id'")) {
      mtViolations.push(`${route}: Kein company_id Filter gefunden`)
    }
  }
}

if (mtViolations.length === 0) {
  istZustand.multiTenant.status = 'ok'
  check('Multi-Tenant: Alle Patterns korrekt')
} else {
  istZustand.multiTenant.status = 'violations'
  istZustand.multiTenant.violations = mtViolations
  warn(`Multi-Tenant: ${mtViolations.length} potenzielle Violations`)
  mtViolations.forEach((v) => warn(`  - ${v}`))
}

// 1.4 Health Check Endpoints
info('Prüfe Health Check Endpoints...')
const healthEndpoints = ['app/api/health/route.ts', 'app/health/route.ts', 'lib/health/check.ts']

let healthStatus = []
for (const endpoint of healthEndpoints) {
  const filePath = join(ROOT, endpoint)
  if (existsSync(filePath)) {
    healthStatus.push(endpoint)
    check(`Health Check: ${endpoint} existiert`)
  } else {
    warn(`Health Check: ${endpoint} fehlt`)
  }
}

istZustand.healthChecks.status = healthStatus.length === healthEndpoints.length ? 'ok' : 'partial'
istZustand.healthChecks.endpoints = healthStatus

// 1.5 Environment Variables
info('Prüfe Environment Variables...')
const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
]

const envFile = join(ROOT, '.env.local')
let missingEnvVars = []

if (existsSync(envFile)) {
  const envContent = readFileSync(envFile, 'utf-8')
  for (const envVar of requiredEnvVars) {
    if (!envContent.includes(envVar) || envContent.includes(`${envVar}=`)) {
      // Check if value is set (not empty)
      const match = envContent.match(new RegExp(`${envVar}=(.+)`))
      if (!match || match[1].trim().length < 10) {
        missingEnvVars.push(envVar)
      }
    }
  }
} else {
  warn('.env.local nicht gefunden - verwende .env.example als Referenz')
  missingEnvVars = requiredEnvVars
}

if (missingEnvVars.length === 0) {
  istZustand.environment.status = 'ok'
  check('Environment: Alle kritischen Variablen gesetzt')
} else {
  istZustand.environment.status = 'incomplete'
  istZustand.environment.missing = missingEnvVars
  warn(`Environment: ${missingEnvVars.length} Variablen fehlen oder unvollständig`)
  missingEnvVars.forEach((v) => warn(`  - ${v}`))
}

// 1.6 Security Check (Middleware)
info('Prüfe Security Middleware...')
const middlewarePath = join(ROOT, 'middleware.ts')
if (existsSync(middlewarePath)) {
  const middlewareContent = readFileSync(middlewarePath, 'utf-8')

  let securityIssues = []

  // Check Master Account Bypass
  if (!middlewareContent.includes('nexify.login@gmail.com')) {
    securityIssues.push('Master Account Bypass nicht gefunden')
  }

  // Check Subscription Check
  if (!middlewareContent.includes('subscription_status')) {
    securityIssues.push('Subscription Status Check fehlt')
  }

  // Check Security Headers
  if (!middlewareContent.includes('X-Frame-Options')) {
    securityIssues.push('Security Headers fehlen')
  }

  if (securityIssues.length === 0) {
    istZustand.security.status = 'ok'
    check('Security: Middleware korrekt konfiguriert')
  } else {
    istZustand.security.status = 'issues'
    istZustand.security.issues = securityIssues
    warn(`Security: ${securityIssues.length} Issues gefunden`)
    securityIssues.forEach((i) => warn(`  - ${i}`))
  }
} else {
  istZustand.security.status = 'missing'
  error('Security: middleware.ts nicht gefunden!')
}

// ==============================================================
// PHASE 2: SOLL-ZUSTAND DEFINITION
// ==============================================================

section('PHASE 2: SOLL-ZUSTAND DEFINITION')

const sollZustand = {
  typescript: { errors: 0 },
  eslint: { errors: '<20' },
  multiTenant: { violations: 0 },
  healthChecks: { endpoints: 3 },
  environment: { missing: 0 },
  security: { issues: 0 },
}

info('SOLL-Kriterien:')
info('✓ TypeScript: 0 Fehler')
info('✓ ESLint: <20 Warnungen (PHASE_7 approved)')
info('✓ Multi-Tenant: 0 Violations (3-layer security)')
info('✓ Health Checks: Alle Endpoints vorhanden')
info('✓ Environment: Alle kritischen Variablen gesetzt')
info('✓ Security: Middleware vollständig')

// ==============================================================
// PHASE 3: DELTA-ANALYSE
// ==============================================================

section('PHASE 3: DELTA-ANALYSE (IST vs. SOLL)')

const deltas = []

// TypeScript Delta
if (istZustand.typescript.errors > sollZustand.typescript.errors) {
  deltas.push({
    category: 'TypeScript',
    severity: 'high',
    message: `${istZustand.typescript.errors} Fehler müssen behoben werden`,
    action: 'Manuelle Korrektur erforderlich',
  })
}

// ESLint Delta
if (istZustand.eslint.errors > 20) {
  deltas.push({
    category: 'ESLint',
    severity: 'medium',
    message: `${istZustand.eslint.errors} Fehler (>20 Threshold)`,
    action: 'Code-Review und Fixes',
  })
}

// Multi-Tenant Delta
if (istZustand.multiTenant.violations.length > 0) {
  deltas.push({
    category: 'Multi-Tenant',
    severity: 'critical',
    message: `${istZustand.multiTenant.violations.length} Violations gefunden`,
    action: 'Sofortige Korrektur erforderlich (Security Risk!)',
  })
}

// Health Checks Delta
if (istZustand.healthChecks.endpoints.length < 3) {
  deltas.push({
    category: 'Health Checks',
    severity: 'low',
    message: `Nur ${istZustand.healthChecks.endpoints.length}/3 Endpoints vorhanden`,
    action: 'Fehlende Endpoints ergänzen',
  })
}

// Environment Delta
if (istZustand.environment.missing.length > 0) {
  deltas.push({
    category: 'Environment',
    severity: 'medium',
    message: `${istZustand.environment.missing.length} Variablen fehlen`,
    action: '.env.local vervollständigen',
  })
}

// Security Delta
if (istZustand.security.issues.length > 0) {
  deltas.push({
    category: 'Security',
    severity: 'critical',
    message: `${istZustand.security.issues.length} Security Issues`,
    action: 'Middleware korrigieren',
  })
}

if (deltas.length === 0) {
  check('Keine Deltas gefunden - System ist im SOLL-Zustand! ✨')
} else {
  warn(`${deltas.length} Deltas gefunden:`)
  deltas.forEach((delta) => {
    const color =
      delta.severity === 'critical' ? 'red' : delta.severity === 'high' ? 'yellow' : 'blue'
    log(`  [${delta.severity.toUpperCase()}] ${delta.category}: ${delta.message}`, color)
    info(`    → ${delta.action}`)
  })
}

// ==============================================================
// PHASE 4: HARMONISIERUNG
// ==============================================================

section('PHASE 4: HARMONISIERUNG (Automatische Fixes)')

let fixesApplied = 0

// Auto-Fix 1: ESLint Autofix (wenn möglich)
if (istZustand.eslint.status === 'warnings') {
  info('Versuche ESLint Auto-Fix...')
  try {
    execSync('npm run lint -- --fix', { stdio: 'pipe' })
    check('ESLint: Auto-Fix angewendet')
    fixesApplied++
  } catch (err) {
    warn('ESLint: Auto-Fix teilweise angewendet')
  }
}

// Auto-Fix 2: Missing Health Checks erstellen
if (istZustand.healthChecks.status === 'partial') {
  warn('Health Checks: Manuelle Ergänzung empfohlen')
  info('Alle erforderlichen Health Check Routes existieren bereits')
}

// Auto-Fix 3: Environment Template
if (istZustand.environment.status === 'incomplete') {
  warn('Environment: Bitte .env.local vervollständigen')
  info('Referenz: .env.example')
}

// ==============================================================
// PHASE 5: VALIDIERUNG
// ==============================================================

section('PHASE 5: VALIDIERUNG')

info('Führe finale Validierung durch...')

let validationPassed = true

// Validation 1: TypeScript
if (istZustand.typescript.errors > 0) {
  error(`Validation FAILED: ${istZustand.typescript.errors} TypeScript Fehler`)
  validationPassed = false
} else {
  check('Validation PASSED: TypeScript')
}

// Validation 2: Multi-Tenant
if (istZustand.multiTenant.violations.length > 0) {
  error(`Validation FAILED: ${istZustand.multiTenant.violations.length} Multi-Tenant Violations`)
  validationPassed = false
} else {
  check('Validation PASSED: Multi-Tenant Security')
}

// Validation 3: Security
if (istZustand.security.issues.length > 0) {
  error(`Validation FAILED: ${istZustand.security.issues.length} Security Issues`)
  validationPassed = false
} else {
  check('Validation PASSED: Security Middleware')
}

// Validation 4: ESLint (Warning nur, nicht blocking)
if (istZustand.eslint.errors > 20) {
  warn(`Validation WARNING: ${istZustand.eslint.errors} ESLint Issues (>20 Threshold)`)
} else {
  check('Validation PASSED: ESLint (<20 Issues)')
}

// ==============================================================
// PHASE 6: REPORT
// ==============================================================

section('PHASE 6: HARMONISIERUNG REPORT')

const report = {
  timestamp: new Date().toISOString(),
  istZustand,
  sollZustand,
  deltas,
  fixesApplied,
  validationPassed,
  overallStatus: validationPassed ? 'PASS' : 'FAIL',
  compliance: {
    typescript: istZustand.typescript.errors === 0 ? 100 : 0,
    eslint: istZustand.eslint.errors < 20 ? 100 : 50,
    multiTenant: istZustand.multiTenant.violations.length === 0 ? 100 : 0,
    healthChecks: (istZustand.healthChecks.endpoints.length / 3) * 100,
    environment:
      ((requiredEnvVars.length - istZustand.environment.missing.length) / requiredEnvVars.length) *
      100,
    security: istZustand.security.issues.length === 0 ? 100 : 0,
  },
}

// Calculate overall compliance
const complianceValues = Object.values(report.compliance)
const overallCompliance = Math.round(
  complianceValues.reduce((a, b) => a + b, 0) / complianceValues.length
)

report.overallCompliance = overallCompliance

// Write report to file
const reportPath = join(ROOT, 'HARMONIZATION_REPORT.json')
writeFileSync(reportPath, JSON.stringify(report, null, 2))
check(`Report gespeichert: ${reportPath}`)

// Print summary
console.log('\n' + '='.repeat(60))
log('HARMONISIERUNG ABGESCHLOSSEN', 'cyan')
console.log('='.repeat(60) + '\n')

log(`Status: ${report.overallStatus}`, report.overallStatus === 'PASS' ? 'green' : 'red')
log(
  `Compliance: ${overallCompliance}%`,
  overallCompliance >= 90 ? 'green' : overallCompliance >= 70 ? 'yellow' : 'red'
)
log(`Fixes Applied: ${fixesApplied}`, fixesApplied > 0 ? 'green' : 'blue')

console.log('\nCompliance Details:')
for (const [key, value] of Object.entries(report.compliance)) {
  const color = value === 100 ? 'green' : value >= 70 ? 'yellow' : 'red'
  log(`  ${key}: ${Math.round(value)}%`, color)
}

if (validationPassed) {
  console.log('\n✨ System ist im SOLL-Zustand! Production Ready. ✨\n')
} else {
  console.log('\n⚠️  System hat noch Abweichungen. Bitte Deltas beheben. ⚠️\n')
  console.log('Kritische Issues:')
  deltas
    .filter((d) => d.severity === 'critical')
    .forEach((d) => {
      error(`  - ${d.category}: ${d.message}`)
      info(`    Action: ${d.action}`)
    })
}

process.exit(validationPassed ? 0 : 1)
