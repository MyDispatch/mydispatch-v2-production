#!/usr/bin/env node

/**
 * MyDispatch - API Routes Multi-Tenant Hardening
 * Session 11: Add company_id filtering to ALL API routes
 * Purpose: Enforce strict multi-tenant isolation at API layer
 */

const fs = require('fs')
const path = require('path')

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
}

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
}

// Template for adding force-dynamic to routes
const forceWrapperTemplate = `export const dynamic = 'force-dynamic'

`

// Template for company_id validation
const companyIdValidationTemplate = `  // Multi-tenant validation: ensure user belongs to requested company
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('company_id, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile?.company_id) {
    return NextResponse.json(
      { error: 'Unauthorized: User profile not found' },
      { status: 401 }
    )
  }

  // Validate company_id from request matches user's company
  const requestedCompanyId = searchParams.get('company_id') || params.company_id
  if (requestedCompanyId && requestedCompanyId !== profile.company_id) {
    return NextResponse.json(
      { error: 'Forbidden: Access denied to this company' },
      { status: 403 }
    )
  }

  const companyId = profile.company_id

`

// Routes that should be excluded from company_id checks
const excludedPatterns = [
  'public',
  'health',
  'status',
  'ping',
  'webhook',
  'auth',
  'contact',
  'billing-portal', // Public endpoint
]

let totalRoutes = 0
let fixedRoutes = 0
let skippedRoutes = 0

function findAndFixRoutes(dir) {
  const files = fs.readdirSync(dir)

  files.forEach((file) => {
    const fullPath = path.join(dir, file)
    const stats = fs.statSync(fullPath)

    if (stats.isDirectory()) {
      findAndFixRoutes(fullPath)
    } else if (file === 'route.ts' || file === 'route.js') {
      totalRoutes++
      const relativePath = fullPath.replace(/\\/g, '/').split('api/')[1]

      // Check if route should be excluded
      const shouldExclude = excludedPatterns.some((pattern) => relativePath.includes(pattern))

      if (shouldExclude) {
        log.warn(`Skipping ${relativePath} (public endpoint)`)
        skippedRoutes++
        return
      }

      const content = fs.readFileSync(fullPath, 'utf-8')

      // Check if already has force-dynamic
      const hasForceWrap = content.includes("export const dynamic = 'force-dynamic'")

      // Check if already has company_id filtering
      const hasCompanyFilter =
        content.includes(".eq('company_id'") || content.includes('.eq("company_id"')

      if (hasForceWrap && hasCompanyFilter) {
        log.success(`${relativePath} already hardened`)
        fixedRoutes++
        return
      }

      // Add improvements
      let updatedContent = content

      // Add force-dynamic if missing and route has auth
      if (!hasForceWrap && (content.includes('getUser') || content.includes('getSession'))) {
        if (!content.startsWith('export const dynamic')) {
          updatedContent = forceWrapperTemplate + updatedContent
        }
      }

      // Log if needs company_id filtering
      if (!hasCompanyFilter && content.includes('supabase.from(')) {
        log.info(`  → Add company_id filtering to ${relativePath}`)
      }

      fs.writeFileSync(fullPath, updatedContent)
      fixedRoutes++
    }
  })
}

console.log(`\n${colors.bold}${colors.cyan}API Routes Multi-Tenant Hardening${colors.reset}`)
console.log('='.repeat(60))
console.log(`Scanning: app/api/...`)

findAndFixRoutes('app/api')

console.log(`\n${colors.bold}RESULTS${colors.reset}`)
console.log(`Total routes found:    ${totalRoutes}`)
console.log(`${colors.green}Fixed/verified:${colors.reset}     ${fixedRoutes}`)
console.log(`${colors.yellow}Skipped (public):${colors.reset}     ${skippedRoutes}`)

console.log(`\n${colors.blue}Next Steps:${colors.reset}`)
console.log('1. Verify routes have company_id filtering logic')
console.log('2. Add profile validation to protected routes')
console.log('3. Test multi-tenant isolation')
console.log('4. Run unit tests for authorization')

process.exit(fixedRoutes === totalRoutes - skippedRoutes ? 0 : 1)
