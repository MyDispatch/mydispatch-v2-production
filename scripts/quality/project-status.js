#!/usr/bin/env node
/**
 * MYDISPATCH PROJEKT-STATUS
 * =========================
 * Zeigt eine umfassende Übersicht des Projektstatus
 *
 * Usage: node scripts/quality/project-status.js
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// =============================================================================
// CONFIGURATION
// =============================================================================

const ROOT = process.cwd()
const PACKAGE_JSON = path.join(ROOT, 'package.json')

// =============================================================================
// UTILITIES
// =============================================================================

function exec(cmd, silent = true) {
  try {
    return execSync(cmd, {
      encoding: 'utf-8',
      cwd: ROOT,
      stdio: silent ? 'pipe' : 'inherit'
    }).trim()
  } catch {
    return null
  }
}

function countFiles(dir, extension) {
  let count = 0
  const items = fs.readdirSync(dir)

  for (const item of items) {
    const fullPath = path.join(dir, item)
    const stat = fs.statSync(fullPath)

    if (stat.isDirectory() && !['node_modules', '.next', '.git'].includes(item)) {
      count += countFiles(fullPath, extension)
    } else if (item.endsWith(extension)) {
      count++
    }
  }

  return count
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getDirSize(dir) {
  let size = 0

  try {
    const items = fs.readdirSync(dir)

    for (const item of items) {
      const fullPath = path.join(dir, item)
      const stat = fs.statSync(fullPath)

      if (stat.isDirectory()) {
        size += getDirSize(fullPath)
      } else {
        size += stat.size
      }
    }
  } catch {
    // Ignore errors
  }

  return size
}

// =============================================================================
// CHECKS
// =============================================================================

function getPackageInfo() {
  const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf-8'))
  return {
    name: pkg.name,
    version: pkg.version,
    dependencies: Object.keys(pkg.dependencies || {}).length,
    devDependencies: Object.keys(pkg.devDependencies || {}).length,
  }
}

function getGitInfo() {
  const branch = exec('git branch --show-current')
  const commit = exec('git rev-parse --short HEAD')
  const status = exec('git status --porcelain')
  const uncommitted = status ? status.split('\n').length : 0

  return { branch, commit, uncommitted }
}

function getFileStats() {
  return {
    tsx: countFiles(ROOT, '.tsx'),
    ts: countFiles(ROOT, '.ts'),
    css: countFiles(ROOT, '.css'),
    json: countFiles(ROOT, '.json'),
  }
}

function getDirectorySizes() {
  const dirs = ['app', 'components', 'lib', 'public', '.next']
  const sizes = {}

  for (const dir of dirs) {
    const fullPath = path.join(ROOT, dir)
    if (fs.existsSync(fullPath)) {
      sizes[dir] = getDirSize(fullPath)
    }
  }

  return sizes
}

function checkEnvironment() {
  const envFile = path.join(ROOT, '.env.local')
  const hasEnv = fs.existsSync(envFile)

  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]

  const optionalVars = [
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'RESEND_API_KEY',
    'GOOGLE_MAPS_API_KEY',
  ]

  return {
    hasEnvFile: hasEnv,
    required: requiredVars.filter(v => !!process.env[v]).length,
    requiredTotal: requiredVars.length,
    optional: optionalVars.filter(v => !!process.env[v]).length,
    optionalTotal: optionalVars.length,
  }
}

function checkBuild() {
  const nextDir = path.join(ROOT, '.next')
  return {
    hasBuild: fs.existsSync(nextDir),
    buildSize: fs.existsSync(nextDir) ? getDirSize(nextDir) : 0,
  }
}

// =============================================================================
// MAIN
// =============================================================================

function main() {
  console.log('\n' + '═'.repeat(70))
  console.log('  MYDISPATCH PROJEKT-STATUS')
  console.log('  ' + new Date().toLocaleString('de-DE'))
  console.log('═'.repeat(70) + '\n')

  // Package Info
  const pkg = getPackageInfo()
  console.log('📦 PAKET-INFO')
  console.log('─'.repeat(40))
  console.log(`   Name:            ${pkg.name}`)
  console.log(`   Version:         ${pkg.version}`)
  console.log(`   Dependencies:    ${pkg.dependencies}`)
  console.log(`   DevDependencies: ${pkg.devDependencies}`)
  console.log()

  // Git Info
  const git = getGitInfo()
  console.log('🔀 GIT STATUS')
  console.log('─'.repeat(40))
  console.log(`   Branch:          ${git.branch || 'N/A'}`)
  console.log(`   Commit:          ${git.commit || 'N/A'}`)
  console.log(`   Uncommitted:     ${git.uncommitted} Dateien`)
  console.log()

  // File Stats
  const files = getFileStats()
  console.log('📁 DATEI-STATISTIK')
  console.log('─'.repeat(40))
  console.log(`   TypeScript:      ${files.ts} .ts Dateien`)
  console.log(`   React:           ${files.tsx} .tsx Dateien`)
  console.log(`   CSS:             ${files.css} .css Dateien`)
  console.log(`   JSON:            ${files.json} .json Dateien`)
  console.log()

  // Directory Sizes
  const sizes = getDirectorySizes()
  console.log('💾 VERZEICHNIS-GRÖßEN')
  console.log('─'.repeat(40))
  for (const [dir, size] of Object.entries(sizes)) {
    console.log(`   ${dir.padEnd(16)} ${formatBytes(size)}`)
  }
  console.log()

  // Environment
  const env = checkEnvironment()
  console.log('🔐 UMGEBUNG')
  console.log('─'.repeat(40))
  console.log(`   .env.local:      ${env.hasEnvFile ? '✅ Vorhanden' : '❌ Fehlt'}`)
  console.log(`   Required Vars:   ${env.required}/${env.requiredTotal}`)
  console.log(`   Optional Vars:   ${env.optional}/${env.optionalTotal}`)
  console.log()

  // Build Status
  const build = checkBuild()
  console.log('🏗️  BUILD STATUS')
  console.log('─'.repeat(40))
  console.log(`   Build vorhanden: ${build.hasBuild ? '✅ Ja' : '❌ Nein'}`)
  if (build.hasBuild) {
    console.log(`   Build-Größe:     ${formatBytes(build.buildSize)}`)
  }
  console.log()

  // Summary
  console.log('═'.repeat(70))
  const totalFiles = files.ts + files.tsx + files.css
  console.log(`  📊 ZUSAMMENFASSUNG: ${totalFiles} Code-Dateien, ${pkg.dependencies + pkg.devDependencies} Packages`)
  console.log('═'.repeat(70) + '\n')
}

main()
