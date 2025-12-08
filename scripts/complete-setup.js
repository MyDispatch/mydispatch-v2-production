#!/usr/bin/env node

/**
 * MyDispatch Complete System Setup
 * Executes ALL harmonization phases automatically
 *
 * Usage:
 *   node scripts/complete-setup.js [--skip-build] [--skip-tests]
 */

const fs = require('fs')
const path = require('path')
const { execSync, spawn } = require('child_process')

const ROOT = process.cwd()
const args = process.argv.slice(2)
const SKIP_BUILD = args.includes('--skip-build')
const SKIP_TESTS = args.includes('--skip-tests')
const SKIP_BOTS = args.includes('--skip-bots')

const LOG = {
  section: (title) => {
    console.log('\n' + '═'.repeat(60))
    console.log(`  ${title}`)
    console.log('═'.repeat(60) + '\n')
  },
  task: (name, status = 'RUNNING') => console.log(`→ ${name}...`),
  success: (name) => console.log(`✓ ${name}`),
  error: (name, msg) => console.error(`✗ ${name}: ${msg}`),
  warn: (msg) => console.warn(`⚠ ${msg}`),
  info: (msg) => console.log(`ℹ ${msg}`),
}

function runCommand(cmd, name) {
  try {
    LOG.task(name)
    execSync(cmd, { cwd: ROOT, stdio: 'inherit' })
    LOG.success(name)
    return true
  } catch (error) {
    LOG.error(name, error.message)
    return false
  }
}

async function runPhase(phaseName, tasks) {
  LOG.section(`Phase: ${phaseName}`)

  let passedCount = 0
  for (const [cmd, name] of tasks) {
    if (runCommand(cmd, name)) {
      passedCount++
    }
  }

  return passedCount === tasks.length
}

async function main() {
  console.log('\n🚀 MyDispatch - COMPLETE SYSTEM HARMONIZATION\n')
  console.log('Options:')
  console.log('  --skip-build   Skip build phase')
  console.log('  --skip-tests   Skip testing phase')
  console.log('  --skip-bots    Skip bot activation\n')

  const results = {}

  // PHASE 1: Dependencies & Setup
  results.phase1 = await runPhase('Dependencies & Setup', [
    ['pnpm install --frozen-lockfile', 'Install Dependencies'],
  ])

  // PHASE 2: Validation
  results.phase2 = await runPhase('Code Validation', [
    ['pnpm lint --max-warnings 100', 'ESLint Check'],
    ['pnpm type-check', 'TypeScript Check'],
  ])

  // PHASE 3: Build
  if (!SKIP_BUILD) {
    results.phase3 = await runPhase('Build', [['pnpm build', 'Next.js Build']])
  } else {
    results.phase3 = true
    LOG.warn('Build phase skipped (--skip-build)')
  }

  // PHASE 4: Testing
  if (!SKIP_TESTS) {
    results.phase4 = await runPhase('Testing', [
      ['pnpm test:unit --passWithNoTests', 'Unit Tests'],
      ['pnpm test:e2e --grep "auth|dashboard" --timeout 30000', 'E2E Tests'],
    ])
  } else {
    results.phase4 = true
    LOG.warn('Testing phase skipped (--skip-tests)')
  }

  // PHASE 5: Optimization
  results.phase5 = await runPhase('Code Optimization', [
    ['node scripts/optimize.js', 'Run Optimization'],
  ])

  // PHASE 6: Health Check
  results.phase6 = await runPhase('System Health Check', [
    ['node scripts/health-check.js', 'Health Verification'],
  ])

  // PHASE 7: Bot Activation
  if (!SKIP_BOTS) {
    results.phase7 = await runPhase('Bot Infrastructure', [
      ['pnpm exec node scripts/cicd/start-bots-simple.mjs', 'Start Bot Infrastructure'],
    ])
  } else {
    results.phase7 = true
    LOG.warn('Bot activation skipped (--skip-bots)')
  }

  // PHASE 8: Pipeline
  results.phase8 = await runPhase('Pipeline Orchestration', [
    ['pnpm exec node scripts/cicd/start-pipeline.mjs', 'Start Pipeline'],
  ])

  // SUMMARY
  LOG.section('HARMONIZATION SUMMARY')

  const allPhases = [
    ['Phase 1: Dependencies', results.phase1],
    ['Phase 2: Validation', results.phase2],
    ['Phase 3: Build', results.phase3],
    ['Phase 4: Testing', results.phase4],
    ['Phase 5: Optimization', results.phase5],
    ['Phase 6: Health', results.phase6],
    ['Phase 7: Bots', results.phase7],
    ['Phase 8: Pipeline', results.phase8],
  ]

  allPhases.forEach(([name, passed]) => {
    console.log(`${passed ? '✓' : '✗'} ${name}`)
  })

  const totalPassed = Object.values(results).filter(Boolean).length
  const totalPhases = Object.keys(results).length

  console.log(`\n${totalPassed}/${totalPhases} phases completed\n`)

  if (totalPassed === totalPhases) {
    console.log('✨ SYSTEM FULLY HARMONIZED AND READY!\n')
    console.log('Available Commands:')
    console.log('  pnpm dev              - Start development server')
    console.log('  pnpm lint             - Run linter')
    console.log('  pnpm build            - Build for production')
    console.log('  pnpm test:unit        - Run unit tests')
    console.log('  pnpm test:e2e         - Run E2E tests')
    console.log('  pnpm bots:start       - Start AI agents')
    console.log('  pnpm pipeline:start   - Run complete pipeline\n')
    process.exit(0)
  } else {
    console.log('⚠ Some phases failed. Review errors above.\n')
    process.exit(1)
  }
}

main().catch((error) => {
  LOG.error('FATAL', error.message)
  process.exit(1)
})
