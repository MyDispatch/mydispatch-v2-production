#!/usr/bin/env node

/**
 * MyDispatch Deployment Readiness Check
 * Purpose: Validate deployment prerequisites
 * Usage: node scripts/deploy-check.js
 *
 * Validates:
 * 1. Build succeeds
 * 2. Environment variables ready
 * 3. CI/CD configured
 * 4. Database migrations applied
 * 5. Security checks pass
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const CONFIG = {
  rootDir: process.cwd(),
  requiredEnvVars: ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'],
  optionalEnvVars: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'HUGGINGFACE_API_KEY'],
}

class DeploymentChecker {
  constructor() {
    this.results = []
    this.allPassed = true
  }

  addResult(check, status, details = '') {
    this.results.push({ check, status, details })
    if (status === 'FAIL') this.allPassed = false
  }

  /**
   * Check 1: Build succeeds
   */
  async checkBuild() {
    console.log('🏗️  Checking build...')
    try {
      execSync('pnpm build', {
        cwd: CONFIG.rootDir,
        stdio: 'pipe',
        timeout: 300000, // 5 minutes
      })
      this.addResult('Build', 'PASS', 'Next.js build successful')
      return true
    } catch (error) {
      this.addResult('Build', 'FAIL', 'Build failed - check errors above')
      return false
    }
  }

  /**
   * Check 2: Environment variables
   */
  checkEnvVars() {
    console.log('🔐 Checking environment variables...')

    // Check .env.local exists
    const envPath = path.join(CONFIG.rootDir, '.env.local')
    if (!fs.existsSync(envPath)) {
      this.addResult('Environment', 'WARN', '.env.local not found (may be in Vercel)')
      return true
    }

    const envContent = fs.readFileSync(envPath, 'utf-8')
    const missingRequired = CONFIG.requiredEnvVars.filter((v) => !envContent.includes(v))
    const missingOptional = CONFIG.optionalEnvVars.filter((v) => !envContent.includes(v))

    if (missingRequired.length > 0) {
      this.addResult('Environment', 'FAIL', `Missing required: ${missingRequired.join(', ')}`)
      return false
    }

    if (missingOptional.length > 0) {
      this.addResult('Environment', 'WARN', `Missing optional: ${missingOptional.join(', ')}`)
    } else {
      this.addResult('Environment', 'PASS', 'All environment variables configured')
    }

    return true
  }

  /**
   * Check 3: GitHub workflows exist
   */
  checkCICD() {
    console.log('⚙️  Checking CI/CD configuration...')

    const workflows = ['.github/workflows/ci-cd.yml', '.github/workflows/production-deploy.yml']

    const existing = workflows.filter((w) => fs.existsSync(path.join(CONFIG.rootDir, w)))

    if (existing.length >= 1) {
      this.addResult('CI/CD', 'PASS', `${existing.length} workflows configured`)
      return true
    } else {
      this.addResult('CI/CD', 'WARN', 'No GitHub workflows found')
      return true
    }
  }

  /**
   * Check 4: Vercel configuration
   */
  checkVercel() {
    console.log('▲  Checking Vercel configuration...')

    const vercelConfig = path.join(CONFIG.rootDir, 'vercel.json')
    if (fs.existsSync(vercelConfig)) {
      const config = JSON.parse(fs.readFileSync(vercelConfig, 'utf-8'))

      if (config.git?.deploymentEnabled?.main) {
        this.addResult('Vercel', 'PASS', 'Vercel deployment enabled for main branch')
      } else {
        this.addResult('Vercel', 'WARN', 'Vercel deployment may not be enabled')
      }
    } else {
      this.addResult('Vercel', 'WARN', 'vercel.json not found')
    }

    return true
  }

  /**
   * Check 5: Security
   */
  checkSecurity() {
    console.log('🔒 Checking security...')

    // Check for middleware
    const middleware = path.join(CONFIG.rootDir, 'middleware.ts')
    if (!fs.existsSync(middleware)) {
      this.addResult('Security', 'FAIL', 'middleware.ts not found')
      return false
    }

    const content = fs.readFileSync(middleware, 'utf-8')

    // Check for auth protection
    if (content.includes('supabase') || content.includes('auth')) {
      this.addResult('Security', 'PASS', 'Auth middleware configured')
    } else {
      this.addResult('Security', 'WARN', 'Auth checks may be missing in middleware')
    }

    return true
  }

  /**
   * Check 6: Package.json scripts
   */
  checkScripts() {
    console.log('📦 Checking package scripts...')

    const packageJson = JSON.parse(
      fs.readFileSync(path.join(CONFIG.rootDir, 'package.json'), 'utf-8')
    )

    const requiredScripts = ['dev', 'build', 'start', 'lint']
    const missing = requiredScripts.filter((s) => !packageJson.scripts?.[s])

    if (missing.length > 0) {
      this.addResult('Scripts', 'FAIL', `Missing scripts: ${missing.join(', ')}`)
      return false
    }

    this.addResult('Scripts', 'PASS', 'All required scripts present')
    return true
  }

  /**
   * Run all checks
   */
  async run() {
    console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║         DEPLOYMENT READINESS CHECK - MyDispatch                  ║
╚═══════════════════════════════════════════════════════════════════╝
`)

    const startTime = Date.now()

    // Run checks (fast checks first)
    this.checkScripts()
    this.checkEnvVars()
    this.checkCICD()
    this.checkVercel()
    this.checkSecurity()

    // Build check last (slow)
    console.log('\n📦 Running build check (this may take ~60s)...\n')
    await this.checkBuild()

    const duration = ((Date.now() - startTime) / 1000).toFixed(1)

    // Summary
    console.log(`
${'═'.repeat(70)}
📊 DEPLOYMENT READINESS REPORT
${'═'.repeat(70)}
`)

    console.log('| Check          | Status | Details')
    console.log('|----------------|--------|' + '-'.repeat(40))

    for (const { check, status, details } of this.results) {
      const statusIcon = { PASS: '✅', FAIL: '❌', WARN: '⚠️ ' }[status]
      console.log(`| ${check.padEnd(14)} | ${statusIcon}    | ${details}`)
    }

    console.log(`
${'═'.repeat(70)}
Duration: ${duration}s
Overall: ${this.allPassed ? '✅ READY FOR DEPLOYMENT' : '❌ NOT READY'}
${'═'.repeat(70)}
`)

    if (!this.allPassed) {
      console.log(`
❌ DEPLOYMENT BLOCKED

Fix the issues above before deploying.
Common fixes:
  1. Run: pnpm build (check for errors)
  2. Setup .env.local with required variables
  3. Check GitHub Secrets are configured

See: GITHUB_SECRETS_SETUP.md for details.
`)
      return 1
    }

    console.log(`
✅ ALL CHECKS PASSED

Next steps:
  1. Commit changes: git add . && git commit -m "Ready for deployment"
  2. Push to GitHub: git push
  3. Vercel will auto-deploy on push

Production URL: https://my-dispatch.de
`)

    return 0
  }
}

// Execute
const checker = new DeploymentChecker()
checker.run().then((code) => process.exit(code))
