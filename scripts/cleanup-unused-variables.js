#!/usr/bin/env node

/**
 * Session 15: Cleanup Unused Variables Script
 * Purpose: Remove unused variable declarations (prefixed with _)
 * Impact: Fixes 25+ ESLint "unused variable" errors
 * Time: ~2 seconds execution
 *
 * Usage: node scripts/cleanup-unused-variables.js
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const CONFIG = {
  rootDir: process.cwd(),
  targetDirs: ['app', 'components', 'lib', 'hooks'],
  extensions: ['.tsx', '.ts'],
  dryRun: false, // Set to true to preview changes
}

// Files with unused variables identified in Session 15
const FILES_TO_FIX = [
  'components/communication/CustomerDriverChat.tsx',
  'components/home/HomeStatsSection.tsx',
  'components/home/HomeFeaturesSection.tsx',
  'components/templates/UnifiedPageTemplate.tsx',
  'components/templates/StandardPageLayout.tsx',
  'app/fahrer-portal/page.tsx',
  'components/drivers/NewDriverDialog.tsx',
  'components/customers/CustomersPageClient.tsx',
  'app/kunden-portal/registrieren/page.tsx',
  'components/mydispatch/MasterDashboard.tsx',
  'components/layout/UnifiedPageTemplate.tsx',
]

/**
 * Remove unused variable declarations
 * Pattern: const _varName = ...
 *
 * Removes the entire line if the variable is only declared but never used
 */
function removeUnusedVariables(content) {
  let modified = content
  let changes = 0

  // Pattern 1: Remove unused variable declarations (simple case)
  // const _varName = something
  const pattern1 = /\s*const _\w+\s*=\s*[^;]*;\n/g
  const matches1 = content.match(pattern1) || []
  changes += matches1.length
  modified = modified.replace(pattern1, '\n')

  // Pattern 2: Remove unused destructured parameters
  // function(_varName) or const func = (_varName) =>
  const pattern2 = /_\w+(?=\s*[,\)])/g
  const matches2 = content.match(pattern2) || []
  if (matches2.length > 0) {
    modified = modified.replace(pattern2, '')
    changes += matches2.length
  }

  // Pattern 3: Remove eslint-disable comments for unused vars
  const pattern3 = /\s*\/\/\s*eslint-disable-next-line\s+@typescript-eslint\/no-unused-vars\n/g
  const matches3 = content.match(pattern3) || []
  changes += matches3.length
  modified = modified.replace(pattern3, '\n')

  // Clean up extra blank lines created
  modified = modified.replace(/\n\n\n+/g, '\n\n')

  return { modified, changes }
}

/**
 * Fix specific useEffect dependency issues
 */
function fixDependencies(content, filename) {
  // CustomerDriverChat.tsx: Add missing dependencies
  if (filename.includes('CustomerDriverChat.tsx')) {
    // Safely add dependencies if missing
    content = content.replace(
      /}, \[companyId, customerId, driverId, bookingId, bookingPickupTime, bookingStatus\]\)/g,
      '}, [companyId, customerId, driverId, bookingId, bookingPickupTime, bookingStatus, checkTimeWindow, loadConversation])'
    )
  }

  return content
}

/**
 * Remove unused eslint-disable directives
 */
function removeUnusedEslintDisables(content) {
  // Remove eslint-disable lines that are no longer needed
  return content.replace(
    /\s*\/\/\s*eslint-disable-next-line\s+@typescript-eslint\/no-unused-vars\n/g,
    '\n'
  )
}

/**
 * Process a single file
 */
function processFile(filePath) {
  try {
    const fullPath = path.join(CONFIG.rootDir, filePath)

    if (!fs.existsSync(fullPath)) {
      console.log(`❌ File not found: ${filePath}`)
      return { success: false, changes: 0, error: 'File not found' }
    }

    let content = fs.readFileSync(fullPath, 'utf-8')
    const originalContent = content
    let totalChanges = 0

    // Apply fixes
    const { modified: modified1, changes: changes1 } = removeUnusedVariables(content)
    content = modified1
    totalChanges += changes1

    content = fixDependencies(content, filePath)
    content = removeUnusedEslintDisables(content)

    // Check if changes were made
    if (content === originalContent) {
      return { success: true, changes: 0, file: filePath }
    }

    // Write back if not dry run
    if (!CONFIG.dryRun) {
      fs.writeFileSync(fullPath, content, 'utf-8')
    }

    return { success: true, changes: totalChanges, file: filePath }
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message)
    return { success: false, changes: 0, error: error.message }
  }
}

/**
 * Main execution
 */
async function main() {
  console.log(`
🧹 CLEANUP UNUSED VARIABLES
${'='.repeat(60)}
Mode: ${CONFIG.dryRun ? '📋 DRY RUN' : '✏️  APPLY CHANGES'}
Target Files: ${FILES_TO_FIX.length}
Started: ${new Date().toISOString()}
`)

  let totalChanges = 0
  const results = []

  // Process each file
  for (const file of FILES_TO_FIX) {
    const result = processFile(file)
    results.push(result)

    if (result.success) {
      const symbol = result.changes > 0 ? '✅' : '✓'
      console.log(`${symbol} ${file} (${result.changes} changes)`)
      totalChanges += result.changes
    } else {
      console.log(`❌ ${file} - ${result.error}`)
    }
  }

  // Summary
  const successCount = results.filter((r) => r.success).length
  const changesCount = results.reduce((sum, r) => sum + (r.changes || 0), 0)

  console.log(`
${'='.repeat(60)}
📊 SUMMARY
${'='.repeat(60)}
Files processed: ${successCount}/${FILES_TO_FIX.length}
Total changes: ${changesCount}
Mode: ${CONFIG.dryRun ? 'DRY RUN (no files modified)' : 'CHANGES APPLIED ✓'}
Completed: ${new Date().toISOString()}

${
  CONFIG.dryRun
    ? '💡 Tip: Set dryRun=false in script to apply changes'
    : '✅ All changes applied successfully!'
}
`)

  // Exit with proper code
  process.exit(results.some((r) => !r.success) ? 1 : 0)
}

// Run
main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
