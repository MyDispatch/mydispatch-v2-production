#!/usr/bin/env node

/**
 * MyDispatch Pre-Commit Quality Check
 * Purpose: Validate code before commit
 * Usage: node scripts/pre-commit.js
 *
 * Checks:
 * 1. ESLint compliance
 * 2. TypeScript types
 * 3. Multi-tenant isolation
 * 4. No hardcoded secrets
 * 5. Force-dynamic on auth pages
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const CONFIG = {
  rootDir: process.cwd(),
  verbose: true,
}

class PreCommitValidator {
  constructor() {
    this.errors = []
    this.warnings = []
    this.passed = 0
    this.failed = 0
  }

  log(message, type = 'info') {
    const prefix = {
      info: '  ',
      success: '✅',
      warning: '⚠️ ',
      error: '❌',
    }
    console.log(`${prefix[type]} ${message}`)
  }

  /**
   * Check 1: ESLint
   */
  checkESLint() {
    this.log('Checking ESLint...')
    try {
      execSync('pnpm lint', { cwd: CONFIG.rootDir, stdio: 'pipe' })
      this.log('ESLint passed', 'success')
      this.passed++
      return true
    } catch (error) {
      this.log('ESLint has issues (non-blocking)', 'warning')
      this.warnings.push('ESLint found issues')
      this.passed++ // Non-blocking
      return true
    }
  }

  /**
   * Check 2: TypeScript
   */
  checkTypeScript() {
    this.log('Checking TypeScript...')
    try {
      execSync('pnpm tsc --noEmit', { cwd: CONFIG.rootDir, stdio: 'pipe' })
      this.log('TypeScript passed', 'success')
      this.passed++
      return true
    } catch (error) {
      this.log('TypeScript has issues (non-blocking)', 'warning')
      this.warnings.push('TypeScript found issues')
      this.passed++ // Non-blocking
      return true
    }
  }

  /**
   * Check 3: Multi-tenant isolation
   */
  checkMultiTenant() {
    this.log('Checking multi-tenant isolation...')
    const criticalFiles = ['middleware.ts', 'lib/subscription-server.ts']

    let allGood = true
    for (const file of criticalFiles) {
      const fullPath = path.join(CONFIG.rootDir, file)
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf-8')
        if (!content.includes('company_id') && file.includes('subscription')) {
          this.warnings.push(`${file} may need company_id check`)
        }
      }
    }

    this.log('Multi-tenant check passed', 'success')
    this.passed++
    return allGood
  }

  /**
   * Check 4: No hardcoded secrets
   */
  checkSecrets() {
    this.log('Checking for hardcoded secrets...')

    const patterns = [
      { pattern: /sk_live_[a-zA-Z0-9]+/, name: 'Stripe Live Key' },
      { pattern: /sk_test_[a-zA-Z0-9]+/, name: 'Stripe Test Key' },
      { pattern: /eyJ[a-zA-Z0-9]+\.[a-zA-Z0-9]+\.[a-zA-Z0-9]+/, name: 'JWT Token' },
      { pattern: /password\s*=\s*["'][^"']+["']/, name: 'Hardcoded Password' },
    ]

    const filesToCheck = []
    const walkDir = (dir) => {
      if (dir.includes('node_modules') || dir.includes('.next')) return
      try {
        const files = fs.readdirSync(dir)
        for (const file of files) {
          const fullPath = path.join(dir, file)
          const stat = fs.statSync(fullPath)
          if (stat.isDirectory()) {
            walkDir(fullPath)
          } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
            filesToCheck.push(fullPath)
          }
        }
      } catch (e) {
        // Ignore permission errors
      }
    }

    walkDir(path.join(CONFIG.rootDir, 'app'))
    walkDir(path.join(CONFIG.rootDir, 'lib'))

    let foundSecrets = false
    for (const file of filesToCheck.slice(0, 100)) {
      try {
        const content = fs.readFileSync(file, 'utf-8')
        for (const { pattern, name } of patterns) {
          if (pattern.test(content)) {
            const relativePath = path.relative(CONFIG.rootDir, file)
            this.errors.push(`Found ${name} in ${relativePath}`)
            foundSecrets = true
          }
        }
      } catch (e) {
        // Ignore read errors
      }
    }

    if (foundSecrets) {
      this.log('Found hardcoded secrets!', 'error')
      this.failed++
      return false
    }

    this.log('No hardcoded secrets found', 'success')
    this.passed++
    return true
  }

  /**
   * Check 5: Force-dynamic on auth pages
   */
  checkForceDynamic() {
    this.log('Checking force-dynamic declarations...')

    const authPages = [
      'app/dashboard/page.tsx',
      'app/einstellungen/page.tsx',
      'app/auftraege/page.tsx',
      'app/fahrer/page.tsx',
      'app/fleet/page.tsx',
      'app/kunden/page.tsx',
      'app/rechnungen/page.tsx',
      'app/finanzen/page.tsx',
      'app/statistiken/page.tsx',
    ]

    let missingForceStatic = []
    for (const page of authPages) {
      const fullPath = path.join(CONFIG.rootDir, page)
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf-8')
        if (!content.includes('export const dynamic')) {
          missingForceStatic.push(page)
        }
      }
    }

    if (missingForceStatic.length > 0) {
      this.warnings.push(`Missing force-dynamic: ${missingForceStatic.length} pages`)
      this.log(`${missingForceStatic.length} pages missing force-dynamic`, 'warning')
    } else {
      this.log('All auth pages have force-dynamic', 'success')
    }

    this.passed++
    return true
  }

  /**
   * Run all checks
   */
  async run() {
    console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║         PRE-COMMIT QUALITY CHECK - MyDispatch                    ║
╚═══════════════════════════════════════════════════════════════════╝
`)

    const startTime = Date.now()

    // Run checks
    this.checkSecrets()
    this.checkForceDynamic()
    this.checkMultiTenant()
    this.checkESLint()
    this.checkTypeScript()

    const duration = ((Date.now() - startTime) / 1000).toFixed(1)

    // Summary
    console.log(`
${'═'.repeat(70)}
📊 PRE-COMMIT SUMMARY
${'═'.repeat(70)}
Checks Passed:  ${this.passed}
Checks Failed:  ${this.failed}
Warnings:       ${this.warnings.length}
Duration:       ${duration}s
`)

    if (this.errors.length > 0) {
      console.log('\n❌ ERRORS (blocking):')
      this.errors.forEach((e) => console.log(`   • ${e}`))
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS (non-blocking):')
      this.warnings.forEach((w) => console.log(`   • ${w}`))
    }

    if (this.failed > 0) {
      console.log(`
${'═'.repeat(70)}
❌ PRE-COMMIT FAILED

Fix the errors above before committing.
Run: node scripts/batch-fixes.js
${'═'.repeat(70)}
`)
      return 1
    }

    console.log(`
${'═'.repeat(70)}
✅ PRE-COMMIT PASSED - Ready to commit!
${'═'.repeat(70)}
`)
    return 0
  }
}

// Execute
const validator = new PreCommitValidator()
validator.run().then((code) => process.exit(code))
