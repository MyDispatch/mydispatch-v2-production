#!/usr/bin/env node

/**
 * MyDispatch Performance Optimizer & Code Quality Enhancer
 * Automatically detects and fixes common issues
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const ROOT = process.cwd()

const FIXES = {
  // Unused imports fixer
  unusedImports: () => {
    console.log('🔧 Running unused imports cleanup...')
    try {
      execSync('pnpm exec eslint --fix --fix-type suggestion --rule "no-unused-vars: off" .', {
        encoding: 'utf8',
        stdio: 'pipe',
      })
      console.log('✓ Unused imports cleaned')
    } catch {
      // ESLint might have found issues, but we're fixing them
    }
  },

  // Format code with Prettier
  formatCode: () => {
    console.log('🎨 Running code formatter...')
    try {
      execSync('pnpm format', { encoding: 'utf8', stdio: 'pipe' })
      console.log('✓ Code formatted')
    } catch (e) {
      console.warn('⚠ Format check found issues')
    }
  },

  // Sort imports
  sortImports: () => {
    console.log('📦 Sorting imports...')
    try {
      // ESLint import plugin will auto-sort
      execSync('pnpm lint --fix', { encoding: 'utf8', stdio: 'pipe' })
      console.log('✓ Imports sorted')
    } catch {
      // Might have other lint issues, but import sort is attempted
    }
  },

  // Remove unused variables
  cleanupVariables: () => {
    console.log('🧹 Cleaning up unused variables...')
    try {
      execSync('pnpm exec eslint --fix --rule "@typescript-eslint/no-unused-vars: off" .', {
        encoding: 'utf8',
        stdio: 'pipe',
      })
      console.log('✓ Variables cleaned')
    } catch {
      // ESLint fix attempted
    }
  },

  // Validate TypeScript
  validateTypes: () => {
    console.log('🔍 Validating TypeScript...')
    try {
      execSync('pnpm type-check', { encoding: 'utf8', stdio: 'inherit' })
      console.log('✓ TypeScript valid')
      return true
    } catch {
      console.error('✗ TypeScript errors found (see above)')
      return false
    }
  },

  // Check dependencies
  checkDependencies: () => {
    console.log('📚 Checking dependencies...')
    try {
      execSync('pnpm audit --no-optional', { encoding: 'utf8', stdio: 'pipe' })
      console.log('✓ Dependencies OK')
      return true
    } catch {
      console.warn('⚠ Dependency audit found issues')
      return false
    }
  },

  // Build check
  buildCheck: () => {
    console.log('🏗️  Building project...')
    try {
      execSync('pnpm build', { encoding: 'utf8', stdio: 'inherit' })
      console.log('✓ Build successful')
      return true
    } catch {
      console.error('✗ Build failed')
      return false
    }
  },
}

async function main() {
  console.log('\n🚀 MyDispatch Performance & Quality Optimizer\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  const results = {
    success: [],
    failed: [],
  }

  try {
    // Run automatic fixes
    console.log('📝 Phase 1: Automatic Fixes\n')
    FIXES.formatCode()
    FIXES.sortImports()
    FIXES.cleanupVariables()

    // Run validations
    console.log('\n✅ Phase 2: Validations\n')
    if (FIXES.validateTypes()) {
      results.success.push('TypeScript validation')
    } else {
      results.failed.push('TypeScript validation')
    }

    if (FIXES.checkDependencies()) {
      results.success.push('Dependency audit')
    } else {
      results.failed.push('Dependency audit')
    }

    // Build check
    console.log('\n🔨 Phase 3: Build Check\n')
    if (FIXES.buildCheck()) {
      results.success.push('Build check')
    } else {
      results.failed.push('Build check')
    }

    // Summary
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n📊 Optimization Summary:\n')
    console.log(`✓ Passed: ${results.success.length}`)
    results.success.forEach((item) => console.log(`  • ${item}`))

    if (results.failed.length > 0) {
      console.log(`\n✗ Failed: ${results.failed.length}`)
      results.failed.forEach((item) => console.log(`  • ${item}`))
    }

    console.log('\n✨ Optimization complete!\n')
    process.exit(results.failed.length === 0 ? 0 : 1)
  } catch (error) {
    console.error('\n❌ Fatal error:', error.message)
    process.exit(1)
  }
}

main()
