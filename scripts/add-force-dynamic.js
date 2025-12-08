#!/usr/bin/env node

/**
 * Session 15: Add Force-Dynamic Script
 * Purpose: Add 'export const dynamic = "force-dynamic"' to auth-required pages
 * Impact: Fixes potential auth caching issues in multi-tenant setup
 * Time: ~5 seconds execution
 *
 * Usage: node scripts/add-force-dynamic.js
 *
 * Reference: copilot-instructions.md section 3
 * Why: Next.js 16 caches Server Component output by default
 *      force-dynamic ensures fresh render on each request
 */

const fs = require('fs')
const path = require('path')

const CONFIG = {
  rootDir: process.cwd(),
  dryRun: false, // Set to true to preview changes
}

// Pages that require authentication and need force-dynamic
const PAGES_TO_FIX = [
  'app/subscription-required/page.tsx',
  'app/dashboard/page.tsx',
  'app/einstellungen/page.tsx',
  'app/auftraege/page.tsx',
  'app/fahrer/page.tsx',
  'app/fleet/page.tsx',
  'app/rechnungen/page.tsx',
  'app/finanzen/page.tsx',
  'app/statistiken/page.tsx',
  'app/(dashboard)/page.tsx',
]

/**
 * Check if file already has force-dynamic
 */
function hasForceStatic(content) {
  return /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/g.test(content)
}

/**
 * Add force-dynamic declaration to file
 */
function addForceStatic(content, filename) {
  // Skip if already has it
  if (hasForceStatic(content)) {
    return { modified: content, added: false }
  }

  // Add after imports or at top of file
  let modified = content

  // Pattern 1: Add after last import
  const lastImportMatch = content.lastIndexOf('\nimport ')
  if (lastImportMatch !== -1) {
    const endOfLastImport = content.indexOf('\n', lastImportMatch + 1) + 1

    // Check for existing declarations
    const afterImports = content.substring(endOfLastImport)
    const hasOtherDeclarations = /^export\s+const\s+/.test(afterImports)

    if (hasOtherDeclarations) {
      // Add before other declarations
      modified =
        content.substring(0, endOfLastImport) +
        '\nexport const dynamic = "force-dynamic"\n' +
        content.substring(endOfLastImport)
    } else {
      // Add right after imports
      modified =
        content.substring(0, endOfLastImport) +
        '\nexport const dynamic = "force-dynamic"\n' +
        content.substring(endOfLastImport)
    }
  } else {
    // No imports, add at top
    modified = 'export const dynamic = "force-dynamic"\n\n' + content
  }

  return { modified, added: true }
}

/**
 * Process a single file
 */
function processFile(filePath) {
  try {
    const fullPath = path.join(CONFIG.rootDir, filePath)

    if (!fs.existsSync(fullPath)) {
      return { success: false, added: false, file: filePath, reason: 'File not found' }
    }

    const content = fs.readFileSync(fullPath, 'utf-8')
    const { modified, added } = addForceStatic(content, filePath)

    if (!added) {
      return { success: true, added: false, file: filePath, reason: 'Already has force-dynamic' }
    }

    // Write back if not dry run
    if (!CONFIG.dryRun) {
      fs.writeFileSync(fullPath, modified, 'utf-8')
    }

    return { success: true, added: true, file: filePath }
  } catch (error) {
    return { success: false, added: false, file: filePath, reason: error.message }
  }
}

/**
 * Verify all dashboard files
 */
function findDashboardFiles() {
  const dashboardDir = path.join(CONFIG.rootDir, 'app', '(dashboard)')
  if (!fs.existsSync(dashboardDir)) {
    return []
  }

  const files = []
  function walkDir(dir) {
    const entries = fs.readdirSync(dir)
    for (const entry of entries) {
      const fullPath = path.join(dir, entry)
      const stat = fs.statSync(fullPath)
      if (stat.isDirectory() && entry !== 'node_modules') {
        walkDir(fullPath)
      } else if (entry === 'page.tsx') {
        files.push(path.relative(CONFIG.rootDir, fullPath))
      }
    }
  }
  walkDir(dashboardDir)
  return files
}

/**
 * Main execution
 */
async function main() {
  console.log(`
⚡ ADD FORCE-DYNAMIC TO PAGES
${'='.repeat(60)}
Purpose: Fix auth caching in multi-tenant setup
Reference: copilot-instructions.md section 3
Mode: ${CONFIG.dryRun ? '📋 DRY RUN' : '✏️  APPLY CHANGES'}
Started: ${new Date().toISOString()}
`)

  // Find all dashboard pages
  const dashboardFiles = findDashboardFiles()
  const allPages = [...PAGES_TO_FIX, ...dashboardFiles]

  console.log(`
Found:
- Static pages: ${PAGES_TO_FIX.length}
- Dashboard pages: ${dashboardFiles.length}
- Total to check: ${allPages.length}
`)

  let added = 0
  let skipped = 0
  let errors = 0
  const results = []

  // Process each file
  for (const file of allPages) {
    const result = processFile(file)
    results.push(result)

    if (result.success) {
      if (result.added) {
        console.log(`✅ Added force-dynamic to ${file}`)
        added++
      } else {
        console.log(`✓ ${file} (${result.reason})`)
        skipped++
      }
    } else {
      console.log(`❌ ${file} - ${result.reason}`)
      errors++
    }
  }

  // Summary
  console.log(`
${'='.repeat(60)}
📊 SUMMARY
${'='.repeat(60)}
Added force-dynamic: ${added}
Already present: ${skipped}
Errors: ${errors}
Mode: ${CONFIG.dryRun ? 'DRY RUN (no files modified)' : 'CHANGES APPLIED ✓'}
Completed: ${new Date().toISOString()}

${
  CONFIG.dryRun
    ? '💡 Tip: Set dryRun=false in script to apply changes'
    : '✅ All force-dynamic declarations added!'
}

🎯 Next Steps:
1. Run: pnpm lint
2. Run: pnpm type-check
3. Run: pnpm build
4. Commit changes
`)

  process.exit(errors > 0 ? 1 : 0)
}

// Run
main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
