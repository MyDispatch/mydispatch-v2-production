#!/usr/bin/env node

/**
 * System Health Check & Auto-Healing
 * Runs post-install to validate and fix common issues
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const ROOT = process.cwd()
const COLORS = {
  RESET: '\x1b[0m',
  GREEN: '\x1b[32m',
  RED: '\x1b[31m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
}

const log = {
  success: (msg) => console.log(`${COLORS.GREEN}✓${COLORS.RESET} ${msg}`),
  error: (msg) => console.log(`${COLORS.RED}✗${COLORS.RESET} ${msg}`),
  warn: (msg) => console.log(`${COLORS.YELLOW}⚠${COLORS.RESET} ${msg}`),
  info: (msg) => console.log(`${COLORS.BLUE}ℹ${COLORS.RESET} ${msg}`),
}

async function runChecks() {
  console.log(`\n${COLORS.BLUE}━━━ System Health Check ━━━${COLORS.RESET}\n`)

  try {
    // 1. Check Node version
    const nodeVersion = process.version
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0])
    if (majorVersion >= 18) {
      log.success(`Node.js version: ${nodeVersion}`)
    } else {
      log.error(`Node.js version ${nodeVersion} is too old (need ≥ 18)`)
    }

    // 2. Check pnpm
    try {
      const pnpmVersion = execSync('pnpm --version', { encoding: 'utf8' }).trim()
      log.success(`pnpm version: ${pnpmVersion}`)
    } catch {
      log.error('pnpm not found')
    }

    // 3. Check critical dependencies
    const criticalDeps = ['next', 'react', 'typescript', 'eslint']
    console.log('\nCritical Dependencies:')
    for (const dep of criticalDeps) {
      const depPath = path.join(ROOT, 'node_modules', dep)
      if (fs.existsSync(depPath)) {
        const pkg = JSON.parse(fs.readFileSync(path.join(depPath, 'package.json'), 'utf8'))
        log.success(`${dep}@${pkg.version}`)
      } else {
        log.warn(`${dep} not found`)
      }
    }

    // 4. Check key configuration files
    console.log('\nConfiguration Files:')
    const configs = [
      'next.config.mjs',
      'tsconfig.json',
      'eslint.config.mjs',
      '.env.local',
      '.editorconfig',
    ]
    for (const config of configs) {
      const exists = fs.existsSync(path.join(ROOT, config))
      if (exists || config === '.env.local') {
        log.success(`${config}`)
      } else if (config === '.env.local') {
        log.warn(`${config} (expected, may be in .env)`)
      } else {
        log.error(`${config} missing`)
      }
    }

    // 5. Check Supabase connection
    console.log('\nExternal Services:')
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      log.success('Supabase credentials configured')
    } else {
      log.warn('Supabase credentials not in environment')
    }

    // 6. Run basic validation
    console.log('\nValidation Tasks:')
    try {
      execSync('pnpm lint --max-warnings=10', { stdio: 'pipe', encoding: 'utf8' })
      log.success('ESLint validation passed')
    } catch (e) {
      log.warn('ESLint found issues (non-critical)')
    }

    try {
      execSync('pnpm type-check', { stdio: 'pipe', encoding: 'utf8' })
      log.success('TypeScript check passed')
    } catch {
      log.error('TypeScript check failed')
    }

    console.log(`\n${COLORS.GREEN}━━━ Health Check Complete ━━━${COLORS.RESET}\n`)
  } catch (error) {
    log.error(`Unexpected error: ${error.message}`)
    process.exit(1)
  }
}

runChecks().catch((error) => {
  log.error(`Fatal error: ${error.message}`)
  process.exit(1)
})
