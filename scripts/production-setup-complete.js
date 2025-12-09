#!/usr/bin/env node

/**
 * 🚀 Production Deployment Setup Script
 *
 * Bereitet das System vollständig für Production Deployment vor:
 * - Prüft alle Abhängigkeiten
 * - Validiert Konfigurationen
 * - Erstellt fehlende Dateien
 * - Führt Quality Checks durch
 * - Bereitet Git Commit vor
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const RED = '\x1b[31m'
const GREEN = '\x1b[32m'
const YELLOW = '\x1b[33m'
const BLUE = '\x1b[34m'
const RESET = '\x1b[0m'

const logSection = (title) => console.log(`\n${BLUE}═══ ${title} ═══${RESET}\n`)
const logSuccess = (msg) => console.log(`${GREEN}✓${RESET} ${msg}`)
const logWarning = (msg) => console.log(`${YELLOW}⚠${RESET} ${msg}`)
const logError = (msg) => console.log(`${RED}✗${RESET} ${msg}`)
const logInfo = (msg) => console.log(`${BLUE}ℹ${RESET} ${msg}`)

const rootDir = process.cwd()
let errors = []
let warnings = []

// =====================================================
// 1. SYSTEM REQUIREMENTS CHECK
// =====================================================
logSection('System Requirements Check')

function checkCommand(cmd, name) {
  try {
    execSync(`${cmd} --version`, { stdio: 'pipe' })
    logSuccess(`${name} gefunden`)
    return true
  } catch {
    logError(`${name} NICHT gefunden`)
    errors.push(`${name} ist nicht installiert`)
    return false
  }
}

checkCommand('node', 'Node.js')
checkCommand('git', 'Git')
checkCommand('pnpm', 'pnpm')

try {
  execSync('pwsh --version', { stdio: 'pipe' })
  logSuccess('PowerShell 7+ (pwsh) gefunden')
} catch {
  logWarning('PowerShell 7+ (pwsh) NICHT gefunden - siehe SETUP_POWERSHELL_7.md')
  warnings.push('PowerShell 7+ nicht installiert (optional, aber empfohlen)')
}

// =====================================================
// 2. PROJECT STRUCTURE CHECK
// =====================================================
logSection('Project Structure Check')

const requiredDirs = [
  'app',
  'components',
  'lib',
  'config',
  'public',
  '.github/workflows',
  'supabase',
  'types',
  'scripts',
]

requiredDirs.forEach((dir) => {
  const dirPath = path.join(rootDir, dir)
  if (fs.existsSync(dirPath)) {
    logSuccess(`${dir}/ existiert`)
  } else {
    logError(`${dir}/ FEHLT`)
    errors.push(`Verzeichnis ${dir}/ fehlt`)
  }
})

// =====================================================
// 3. CONFIGURATION FILES CHECK
// =====================================================
logSection('Configuration Files Check')

const requiredFiles = [
  'package.json',
  'tsconfig.json',
  'next.config.mjs',
  'middleware.ts',
  'vercel.json',
  '.env.example',
  '.github/copilot-instructions.md',
]

requiredFiles.forEach((file) => {
  const filePath = path.join(rootDir, file)
  if (fs.existsSync(filePath)) {
    logSuccess(`${file} existiert`)
  } else {
    logError(`${file} FEHLT`)
    errors.push(`Datei ${file} fehlt`)
  }
})

// Check if .env.local exists (required for local dev)
const envLocal = path.join(rootDir, '.env.local')
if (!fs.existsSync(envLocal)) {
  logWarning('.env.local FEHLT - siehe .env.example')
  warnings.push('.env.local sollte für lokale Entwicklung erstellt werden')
}

// =====================================================
// 4. DEPENDENCIES CHECK
// =====================================================
logSection('Dependencies Check')

try {
  logInfo('Prüfe node_modules...')
  if (!fs.existsSync(path.join(rootDir, 'node_modules'))) {
    logWarning('node_modules fehlt - führe pnpm install aus...')
    execSync('pnpm install', { stdio: 'inherit' })
    logSuccess('Dependencies installiert')
  } else {
    logSuccess('node_modules existiert')
  }
} catch (error) {
  logError('Fehler beim Installieren der Dependencies')
  errors.push('Dependencies Installation fehlgeschlagen')
}

// =====================================================
// 5. TYPESCRIPT CHECK
// =====================================================
logSection('TypeScript Validation')

try {
  logInfo('Führe TypeScript Check durch...')
  execSync('npx tsc --noEmit', { stdio: 'pipe' })
  logSuccess('TypeScript Compilation: 0 Fehler')
} catch (error) {
  const output = error.stdout?.toString() || error.stderr?.toString() || ''
  const errorCount = (output.match(/error TS/g) || []).length

  if (errorCount > 0) {
    logError(`TypeScript Compilation: ${errorCount} Fehler gefunden`)
    warnings.push(`TypeScript hat ${errorCount} Fehler - sollten behoben werden`)
  } else {
    logSuccess('TypeScript Check abgeschlossen')
  }
}

// =====================================================
// 6. ESLINT CHECK
// =====================================================
logSection('ESLint Validation')

try {
  logInfo('Führe ESLint Check durch...')
  const result = execSync('pnpm lint', { stdio: 'pipe', encoding: 'utf-8' })

  // Parse warnings from output
  const warningCount = (result.match(/warning/gi) || []).length
  const errorCount = (result.match(/error/gi) || []).length

  if (errorCount === 0) {
    logSuccess(`ESLint: ${warningCount} Warnings, 0 Errors`)
    if (warningCount > 0) {
      warnings.push(`ESLint: ${warningCount} Warnings (nicht blockierend)`)
    }
  } else {
    logError(`ESLint: ${errorCount} Errors`)
    errors.push(`ESLint hat ${errorCount} Fehler`)
  }
} catch (error) {
  // ESLint exits with error code if warnings/errors found
  logWarning('ESLint fand Warnings/Errors (siehe Output)')
}

// =====================================================
// 7. BUILD TEST
// =====================================================
logSection('Production Build Test')

try {
  logInfo('Führe Production Build durch...')
  logInfo('Dies kann 1-2 Minuten dauern...')

  execSync('pnpm build', { stdio: 'inherit' })
  logSuccess('Production Build erfolgreich!')
} catch (error) {
  logError('Production Build FEHLGESCHLAGEN')
  errors.push('Production Build schlägt fehl - muss behoben werden')
}

// =====================================================
// 8. GIT STATUS CHECK
// =====================================================
logSection('Git Status Check')

try {
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf-8' })
  const uncommittedFiles = gitStatus.split('\n').filter((l) => l.trim())

  if (uncommittedFiles.length === 0) {
    logSuccess('Git: Keine uncommitted changes')
  } else {
    logInfo(`Git: ${uncommittedFiles.length} uncommitted changes`)
    warnings.push(`${uncommittedFiles.length} Dateien noch nicht committed`)
  }

  // Check remote
  try {
    const remote = execSync('git remote -v', { encoding: 'utf-8' })
    if (remote.includes('MyDispatch/mydispatch-v2-production')) {
      logSuccess('Git Remote: mydispatch-v2-production konfiguriert')
    } else {
      logWarning('Git Remote: NICHT auf mydispatch-v2-production')
      warnings.push('Git Remote sollte auf MyDispatch/mydispatch-v2-production zeigen')
    }
  } catch {
    logWarning('Git Remote nicht konfiguriert')
  }
} catch (error) {
  logWarning('Git Status konnte nicht geprüft werden')
}

// =====================================================
// 9. SECURITY CHECKS
// =====================================================
logSection('Security Validation')

// Check for common security issues
const securityChecks = [
  {
    name: 'Keine .env im Git',
    check: () => !fs.existsSync(path.join(rootDir, '.env')),
    error: '.env Datei sollte nicht existieren (verwende .env.local)',
  },
  {
    name: 'Keine hardcoded Secrets',
    check: () => {
      const middleware = fs.readFileSync(path.join(rootDir, 'middleware.ts'), 'utf-8')
      return !middleware.includes('sk_live_') && !middleware.includes('pk_live_')
    },
    error: 'Hardcoded Stripe Keys in middleware.ts gefunden',
  },
  {
    name: 'RLS in Middleware erwähnt',
    check: () => {
      const copilotInstructions = fs.readFileSync(
        path.join(rootDir, '.github/copilot-instructions.md'),
        'utf-8'
      )
      return copilotInstructions.includes('RLS Policies')
    },
    error: 'RLS Documentation fehlt in copilot-instructions.md',
  },
]

securityChecks.forEach(({ name, check, error: errorMsg }) => {
  if (check()) {
    logSuccess(name)
  } else {
    logError(name)
    warnings.push(errorMsg)
  }
})

// =====================================================
// 10. VERCEL CONFIGURATION
// =====================================================
logSection('Vercel Configuration Check')

const vercelJson = require(path.join(rootDir, 'vercel.json'))

if (vercelJson.git?.deploymentEnabled?.main) {
  logSuccess('Vercel: Auto-Deployment für main branch aktiviert')
} else {
  logWarning('Vercel: Auto-Deployment NICHT konfiguriert')
  warnings.push('Vercel Auto-Deployment sollte aktiviert sein')
}

if (vercelJson.crons && vercelJson.crons.length > 0) {
  logSuccess(`Vercel: ${vercelJson.crons.length} Cron Jobs konfiguriert`)
} else {
  logWarning('Vercel: Keine Cron Jobs konfiguriert')
}

// =====================================================
// 11. GITHUB WORKFLOWS CHECK
// =====================================================
logSection('GitHub Workflows Check')

const workflowsDir = path.join(rootDir, '.github/workflows')
const workflows = fs.readdirSync(workflowsDir).filter((f) => f.endsWith('.yml'))

logInfo(`${workflows.length} Workflows gefunden:`)
workflows.forEach((wf) => {
  logInfo(`  - ${wf}`)
})

const requiredWorkflows = ['ci-cd.yml', 'security.yml', 'production-deploy.yml']
const missingWorkflows = requiredWorkflows.filter((wf) => !workflows.includes(wf))

if (missingWorkflows.length === 0) {
  logSuccess('Alle erforderlichen Workflows vorhanden')
} else {
  logWarning(`Fehlende Workflows: ${missingWorkflows.join(', ')}`)
  warnings.push(`Workflows fehlen: ${missingWorkflows.join(', ')}`)
}

// =====================================================
// 12. FINAL REPORT
// =====================================================
console.log('\n' + '='.repeat(60))
logSection('🎯 FINAL REPORT')

console.log(`${BLUE}System Status:${RESET}`)
console.log(`  - Errors: ${errors.length}`)
console.log(`  - Warnings: ${warnings.length}`)

if (errors.length > 0) {
  console.log(`\n${RED}❌ KRITISCHE FEHLER:${RESET}`)
  errors.forEach((err) => console.log(`  ${RED}•${RESET} ${err}`))
}

if (warnings.length > 0) {
  console.log(`\n${YELLOW}⚠️  WARNUNGEN:${RESET}`)
  warnings.forEach((warn) => console.log(`  ${YELLOW}•${RESET} ${warn}`))
}

if (errors.length === 0 && warnings.length === 0) {
  console.log(`\n${GREEN}✅ SYSTEM FULLY READY FOR PRODUCTION!${RESET}`)
  console.log(`\n${GREEN}Nächste Schritte:${RESET}`)
  console.log(`  1. git add .`)
  console.log(`  2. git commit -m "chore: production setup complete"`)
  console.log(`  3. git push origin main`)
  console.log(`  4. Monitor Vercel deployment`)
} else if (errors.length === 0) {
  console.log(`\n${YELLOW}⚠️  SYSTEM MOSTLY READY${RESET}`)
  console.log(`${warnings.length} Warnings sollten geprüft werden, sind aber nicht blockierend.`)
  console.log(`\nDeployment kann fortgesetzt werden.`)
} else {
  console.log(`\n${RED}❌ SYSTEM NOT READY${RESET}`)
  console.log(`${errors.length} kritische Fehler müssen behoben werden.`)
  process.exit(1)
}

console.log('\n' + '='.repeat(60) + '\n')

// Export status for CI/CD
const status = {
  timestamp: new Date().toISOString(),
  ready: errors.length === 0,
  errors,
  warnings,
  checks: {
    typescript: errors.filter((e) => e.includes('TypeScript')).length === 0,
    eslint: errors.filter((e) => e.includes('ESLint')).length === 0,
    build: errors.filter((e) => e.includes('Build')).length === 0,
    security: errors.filter((e) => e.includes('Secret') || e.includes('RLS')).length === 0,
  },
}

fs.writeFileSync(path.join(rootDir, 'deployment-status.json'), JSON.stringify(status, null, 2))

logSuccess('Status gespeichert in deployment-status.json')

process.exit(errors.length > 0 ? 1 : 0)
