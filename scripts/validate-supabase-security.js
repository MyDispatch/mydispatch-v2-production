#!/usr/bin/env node

/**
 * MyDispatch - Supabase Security & Multi-Tenant Audit
 * Session 11: Comprehensive validation of RLS policies, Edge Functions, and data isolation
 *
 * Purpose: Verify multi-tenant isolation across all layers (app + database)
 * Status: PRODUCTION AUDIT SCRIPT
 */

const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')
const { promisify } = require('util')

const execPromise = promisify(exec)

// ============================================================================
// COLORS & OUTPUT
// ============================================================================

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
  header: (msg) => console.log(`\n${colors.bold}${colors.cyan}## ${msg}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.bold}### ${msg}${colors.reset}`),
}

// ============================================================================
// AUDIT STATE
// ============================================================================

const auditResults = {
  timestamp: new Date().toISOString(),
  environment: 'development',
  scores: {
    rls: 0,
    multiTenant: 0,
    edgeFunctions: 0,
    apiRoutes: 0,
    overall: 0,
  },
  issues: [],
  recommendations: [],
  passed: [],
  warnings: [],
}

// ============================================================================
// 1. RLS POLICY AUDIT
// ============================================================================

async function auditRLSPolicies() {
  log.header('1️⃣  RLS Policies Audit')

  const migrationFile = 'supabase/migrations/20251207155450_initial_schema.sql'

  if (!fs.existsSync(migrationFile)) {
    log.error('Migration file not found')
    auditResults.issues.push('RLS: Migration file not found at ' + migrationFile)
    return
  }

  const migrationContent = fs.readFileSync(migrationFile, 'utf-8')

  // Check 1: RLS enabled on tables
  const rlsEnabledCheck = (tableName) => {
    const pattern = new RegExp(`ALTER TABLE.*${tableName}.*ENABLE ROW LEVEL SECURITY`, 'i')
    return pattern.test(migrationContent)
  }

  const tables = ['profiles', 'teams', 'team_members', 'audit_logs']
  const rlsEnabledCount = tables.filter((t) => rlsEnabledCheck(t)).length

  log.info(`Tables with RLS enabled: ${rlsEnabledCount}/${tables.length}`)

  if (rlsEnabledCount === tables.length) {
    log.success('All core tables have RLS enabled')
    auditResults.passed.push('RLS enabled on all tables')
    auditResults.scores.rls += 30
  } else {
    log.error(`Only ${rlsEnabledCount}/${tables.length} tables have RLS enabled`)
    auditResults.issues.push(
      `RLS not enabled on all tables: ${tables.filter((t) => !rlsEnabledCheck(t)).join(', ')}`
    )
  }

  // Check 2: RLS Policy patterns
  const policiesCount = (migrationContent.match(/CREATE POLICY/g) || []).length
  log.info(`Total RLS policies created: ${policiesCount}`)

  if (policiesCount >= 6) {
    log.success('Adequate number of RLS policies (>= 6)')
    auditResults.passed.push('Sufficient RLS policies configured')
    auditResults.scores.rls += 30
  } else {
    log.warn(`Only ${policiesCount} RLS policies found (recommend >= 6)`)
    auditResults.recommendations.push(
      'Add more granular RLS policies for INSERT/UPDATE/DELETE operations'
    )
  }

  // Check 3: Policy filter patterns
  const selectPolicies = migrationContent.match(/FOR SELECT[\s\S]*?USING/g) || []
  const insertPolicies = migrationContent.match(/FOR INSERT[\s\S]*?WITH CHECK/g) || []
  const updatePolicies = migrationContent.match(/FOR UPDATE[\s\S]*?USING/g) || []

  log.info(
    `SELECT policies: ${selectPolicies.length}, INSERT: ${insertPolicies.length}, UPDATE: ${updatePolicies.length}`
  )

  if (selectPolicies.length > 0 && insertPolicies.length > 0) {
    log.success('Both SELECT and INSERT/UPDATE policies configured')
    auditResults.passed.push('Comprehensive policy coverage (SELECT, INSERT, UPDATE)')
    auditResults.scores.rls += 20
  } else {
    log.warn('Missing comprehensive policy coverage')
    auditResults.recommendations.push('Ensure SELECT, INSERT, and UPDATE policies are defined')
  }

  // Check 4: Multi-tenant column isolation
  if (migrationContent.includes('company_id') || migrationContent.includes('team_id')) {
    log.success('Multi-tenant isolation columns detected')
    auditResults.passed.push('Multi-tenant columns (company_id/team_id) present')
    auditResults.scores.rls += 20
  }

  auditResults.scores.rls = Math.min(100, auditResults.scores.rls)
  log.info(`RLS Score: ${auditResults.scores.rls}/100`)
}

// ============================================================================
// 2. MULTI-TENANT API ROUTE AUDIT
// ============================================================================

async function auditAPIRoutes() {
  log.header('2️⃣  API Routes Multi-Tenant Audit')

  const apiDir = 'app/api'

  if (!fs.existsSync(apiDir)) {
    log.error('API directory not found')
    return
  }

  const routeFiles = []

  function findRoutes(dir) {
    const files = fs.readdirSync(dir)
    files.forEach((file) => {
      const fullPath = path.join(dir, file)
      if (fs.statSync(fullPath).isDirectory()) {
        findRoutes(fullPath)
      } else if (file === 'route.ts') {
        routeFiles.push(fullPath)
      }
    })
  }

  findRoutes(apiDir)
  log.info(`Found ${routeFiles.length} API route files`)

  let companyIdFiltered = 0
  const missingCompanyIdCheck = []

  routeFiles.forEach((file) => {
    const content = fs.readFileSync(file, 'utf-8')

    // Check for company_id filtering pattern
    if (content.includes(".eq('company_id'") || content.includes('.eq("company_id"')) {
      companyIdFiltered++
    } else if (content.includes('supabase.from(') || content.includes('supabase.from("')) {
      // This route accesses database but doesn't filter by company_id
      if (!file.includes('public') && !file.includes('health')) {
        missingCompanyIdCheck.push(file.replace(apiDir, ''))
      }
    }
  })

  log.info(`Routes with company_id filtering: ${companyIdFiltered}/${routeFiles.length}`)

  if (companyIdFiltered >= Math.ceil(routeFiles.length * 0.8)) {
    log.success('Most API routes properly filter by company_id')
    auditResults.passed.push(`${companyIdFiltered}/${routeFiles.length} routes filter company_id`)
    auditResults.scores.apiRoutes += 50
  } else {
    log.warn(`Only ${companyIdFiltered}/${routeFiles.length} routes filter company_id`)
    auditResults.issues.push(`Missing company_id filtering in: ${missingCompanyIdCheck.join(', ')}`)
  }

  // Check for profile fetching pattern (best practice)
  const routesWithProfileCheck = routeFiles.filter((file) => {
    const content = fs.readFileSync(file, 'utf-8')
    return content.includes(".from('profiles'") || content.includes('.from("profiles"')
  }).length

  log.info(`Routes with profile validation: ${routesWithProfileCheck}/${routeFiles.length}`)

  if (routesWithProfileCheck >= Math.ceil(routeFiles.length * 0.6)) {
    log.success('Most routes validate user profile before operations')
    auditResults.scores.apiRoutes += 30
  } else {
    log.warn('Profile validation should be more consistent')
    auditResults.recommendations.push('Add profile validation in all protected routes')
  }

  // Check for export const dynamic = 'force-dynamic'
  const forceWrappers = routeFiles.filter((file) => {
    const content = fs.readFileSync(file, 'utf-8')
    return content.includes("export const dynamic = 'force-dynamic'")
  }).length

  log.info(`Routes with force-dynamic: ${forceWrappers}/${routeFiles.length}`)

  if (forceWrappers >= Math.ceil(routeFiles.length * 0.5)) {
    log.success('Adequate cache-busting on protected routes')
    auditResults.scores.apiRoutes += 20
  } else {
    log.warn('Cache-busting not consistent across routes')
    auditResults.recommendations.push('Add "force-dynamic" to all auth-protected routes')
  }

  auditResults.scores.apiRoutes = Math.min(100, auditResults.scores.apiRoutes)
  log.info(`API Routes Score: ${auditResults.scores.apiRoutes}/100`)
}

// ============================================================================
// 3. EDGE FUNCTIONS AUDIT
// ============================================================================

async function auditEdgeFunctions() {
  log.header('3️⃣  Edge Functions Audit')

  const functionsDir = 'supabase/functions'

  if (!fs.existsSync(functionsDir)) {
    log.warn('Edge Functions directory not found - this is expected in early development')
    auditResults.scores.edgeFunctions = 50
    return
  }

  const functions = fs
    .readdirSync(functionsDir)
    .filter((f) => fs.statSync(path.join(functionsDir, f)).isDirectory())

  log.info(`Found ${functions.length} Edge Functions`)

  if (functions.length === 0) {
    log.warn('No Edge Functions found - consider adding for server-side operations')
    auditResults.recommendations.push('Create Edge Functions for sensitive operations')
    auditResults.scores.edgeFunctions = 40
    return
  }

  let functionsWithAuth = 0
  let functionsWithRLS = 0

  functions.forEach((func) => {
    const indexFile = path.join(functionsDir, func, 'index.ts')
    if (fs.existsSync(indexFile)) {
      const content = fs.readFileSync(indexFile, 'utf-8')

      if (content.includes('Authorization') || content.includes('auth')) {
        functionsWithAuth++
      }

      if (content.includes('company_id') || content.includes('user_id')) {
        functionsWithRLS++
      }
    }
  })

  log.info(`Functions with auth checks: ${functionsWithAuth}/${functions.length}`)
  log.info(`Functions with isolation checks: ${functionsWithRLS}/${functions.length}`)

  if (functionsWithAuth === functions.length) {
    log.success('All Edge Functions check authentication')
    auditResults.scores.edgeFunctions += 40
  }

  if (functionsWithRLS >= Math.ceil(functions.length * 0.8)) {
    log.success('Most Edge Functions respect data isolation')
    auditResults.scores.edgeFunctions += 30
  }

  auditResults.scores.edgeFunctions = Math.min(100, auditResults.scores.edgeFunctions)
  log.info(`Edge Functions Score: ${auditResults.scores.edgeFunctions}/100`)
}

// ============================================================================
// 4. ENVIRONMENT VARIABLES AUDIT
// ============================================================================

async function auditEnvironment() {
  log.header('4️⃣  Environment Variables Security')

  const envExample = '.env.example'

  if (!fs.existsSync(envExample)) {
    log.error('.env.example not found')
    auditResults.issues.push('Missing .env.example file')
    return
  }

  const content = fs.readFileSync(envExample, 'utf-8')
  const lines = content.split('\n')

  // Check for sensitive variables
  const sensitivePatterns = [
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'OPENAI_API_KEY',
    'GOOGLE_API_KEY',
  ]

  const documentedVars = sensitivePatterns.filter((pattern) => content.includes(pattern))

  log.info(`Documented critical variables: ${documentedVars.length}/${sensitivePatterns.length}`)

  if (documentedVars.length >= 5) {
    log.success('Critical environment variables documented')
    auditResults.passed.push('Comprehensive environment documentation')
    auditResults.scores.multiTenant += 20
  }

  // Check for comments explaining each variable
  const commentedLines = lines.filter((line) => line.trim().startsWith('#')).length
  log.info(`Documentation lines (comments): ${commentedLines}`)

  if (commentedLines >= Math.ceil(lines.length * 0.3)) {
    log.success('Well-documented environment file')
    auditResults.scores.multiTenant += 15
  }
}

// ============================================================================
// 5. MIDDLEWARE AUDIT
// ============================================================================

async function auditMiddleware() {
  log.header('5️⃣  Middleware Security Checks')

  const middlewareFile = 'middleware.ts'

  if (!fs.existsSync(middlewareFile)) {
    log.error('middleware.ts not found')
    auditResults.issues.push('Missing middleware.ts')
    return
  }

  const content = fs.readFileSync(middlewareFile, 'utf-8')

  // Check for subscription status validation
  if (content.includes('subscription_status') || content.includes('subscription')) {
    log.success('Subscription validation present in middleware')
    auditResults.passed.push('Middleware checks subscription status')
    auditResults.scores.multiTenant += 15
  } else {
    log.warn('No subscription validation found in middleware')
    auditResults.recommendations.push('Add subscription_status checks to middleware')
  }

  // Check for auth enforcement
  if (content.includes('getUser') || content.includes('getSession')) {
    log.success('Authentication enforcement in middleware')
    auditResults.passed.push('Auth checks in middleware')
    auditResults.scores.multiTenant += 15
  } else {
    log.warn('Auth enforcement not clear in middleware')
  }

  // Check for Master Account bypass
  if (content.includes('nexify.login@gmail.com') || content.includes('master')) {
    log.success('Master account bypass logic present')
    auditResults.passed.push('Master account bypass configured')
    auditResults.scores.multiTenant += 10
  }
}

// ============================================================================
// 6. WEBHOOKS SECURITY AUDIT
// ============================================================================

async function auditWebhooks() {
  log.header('6️⃣  Webhooks Security')

  const webhookDir = 'lib/webhooks'

  if (!fs.existsSync(webhookDir)) {
    log.info('Webhooks directory not found - checking app/api/webhooks')

    if (!fs.existsSync('app/api/webhooks')) {
      log.warn('No webhooks directory found')
      return
    }
  }

  const webhookFiles = []

  function findWebhooks(dir) {
    if (!fs.existsSync(dir)) return
    const files = fs.readdirSync(dir)
    files.forEach((file) => {
      const fullPath = path.join(dir, file)
      if (fs.statSync(fullPath).isDirectory()) {
        findWebhooks(fullPath)
      } else if (file.includes('route.ts') || file.includes('webhook')) {
        webhookFiles.push(fullPath)
      }
    })
  }

  findWebhooks('app/api/webhooks')

  log.info(`Found ${webhookFiles.length} webhook files`)

  let webhooksWithVerification = 0

  webhookFiles.forEach((file) => {
    const content = fs.readFileSync(file, 'utf-8')

    // Check for signature verification
    if (
      content.includes('HMAC') ||
      content.includes('timingSafeEqual') ||
      content.includes('crypto') ||
      content.includes('verify')
    ) {
      webhooksWithVerification++
      log.success(`✅ ${file.split('/').pop()}: Signature verification found`)
    } else {
      log.warn(`⚠️  ${file.split('/').pop()}: No signature verification`)
      auditResults.warnings.push(`Webhook in ${file} missing signature verification`)
    }

    // Check for hardcoded secrets
    if (content.includes('WEBHOOK_SECRET') && !content.includes(process.env.WEBHOOK_SECRET)) {
      if (content.match(/WEBHOOK_SECRET\s*=\s*['"][^'"]+['"]/)) {
        log.error(`❌ ${file}: Hardcoded webhook secret detected!`)
        auditResults.issues.push(`Hardcoded webhook secret in ${file}`)
      }
    }
  })

  if (webhooksWithVerification === webhookFiles.length) {
    log.success('All webhooks have signature verification')
    auditResults.scores.multiTenant += 15
  } else if (webhooksWithVerification > 0) {
    log.warn(`Only ${webhooksWithVerification}/${webhookFiles.length} webhooks have verification`)
    auditResults.recommendations.push('Add signature verification to all webhooks')
  }
}

// ============================================================================
// 7. SCHEMA & RELATIONSHIPS AUDIT
// ============================================================================

async function auditSchema() {
  log.header('7️⃣  Database Schema & Relationships')

  const migrationFile = 'supabase/migrations/20251207155450_initial_schema.sql'

  if (!fs.existsSync(migrationFile)) {
    log.error('Migration file not found')
    return
  }

  const content = fs.readFileSync(migrationFile, 'utf-8')

  // Count tables
  const tableCount = (content.match(/CREATE TABLE/g) || []).length
  log.info(`Tables defined: ${tableCount}`)

  // Check for foreign keys
  const fkCount = (content.match(/REFERENCES/g) || []).length
  log.info(`Foreign key relationships: ${fkCount}`)

  if (fkCount >= tableCount - 1) {
    log.success('Good relational structure (FK >= T-1)')
    auditResults.passed.push('Proper foreign key relationships')
    auditResults.scores.multiTenant += 10
  } else {
    log.warn('Consider adding more foreign key constraints')
  }

  // Check for indexes
  const indexCount = (content.match(/CREATE INDEX/g) || []).length
  log.info(`Indexes defined: ${indexCount}`)

  if (indexCount > 0) {
    log.success('Performance indexes present')
    auditResults.passed.push('Database indexes configured')
  } else {
    log.warn('No indexes found - recommend adding for performance')
    auditResults.recommendations.push('Add indexes on frequently queried columns')
  }

  // Check for ON DELETE CASCADE
  const cascadeCount = (content.match(/ON DELETE CASCADE/g) || []).length
  log.info(`Cascade delete constraints: ${cascadeCount}`)

  if (cascadeCount >= tableCount * 0.5) {
    log.success('Good cascade delete coverage')
    auditResults.scores.multiTenant += 10
  } else {
    log.warn('Consider adding cascade delete for data integrity')
  }
}

// ============================================================================
// 8. GENERATE REPORT
// ============================================================================

function generateReport() {
  log.header('📊 AUDIT SUMMARY REPORT')

  // Calculate overall score
  const scores = Object.values(auditResults.scores).filter((s) => typeof s === 'number')
  auditResults.scores.overall = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)

  console.log(`\n${colors.bold}SCORES:${colors.reset}`)
  console.log(`  RLS Policies:       ${auditResults.scores.rls}/100`)
  console.log(`  API Routes:         ${auditResults.scores.apiRoutes}/100`)
  console.log(`  Edge Functions:     ${auditResults.scores.edgeFunctions}/100`)
  console.log(`  Multi-Tenant:       ${auditResults.scores.multiTenant}/100`)
  console.log(
    `  ${colors.bold}OVERALL:${colors.reset}             ${auditResults.scores.overall}/100`
  )

  console.log(`\n${colors.green}✅ PASSED (${auditResults.passed.length}):${colors.reset}`)
  auditResults.passed.forEach((p) => console.log(`  • ${p}`))

  if (auditResults.warnings.length > 0) {
    console.log(`\n${colors.yellow}⚠️  WARNINGS (${auditResults.warnings.length}):${colors.reset}`)
    auditResults.warnings.forEach((w) => console.log(`  • ${w}`))
  }

  if (auditResults.issues.length > 0) {
    console.log(`\n${colors.red}❌ ISSUES (${auditResults.issues.length}):${colors.reset}`)
    auditResults.issues.forEach((i) => console.log(`  • ${i}`))
  }

  console.log(
    `\n${colors.blue}💡 RECOMMENDATIONS (${auditResults.recommendations.length}):${colors.reset}`
  )
  auditResults.recommendations.forEach((r) => console.log(`  • ${r}`))

  // Generate markdown report
  const timestamp = new Date().toISOString()
  const reportMd = `# Supabase Security Audit Report

**Generated:** ${timestamp}
**Overall Score:** ${auditResults.scores.overall}/100

## Scores

- **RLS Policies:** ${auditResults.scores.rls}/100
- **API Routes:** ${auditResults.scores.apiRoutes}/100
- **Edge Functions:** ${auditResults.scores.edgeFunctions}/100
- **Multi-Tenant:** ${auditResults.scores.multiTenant}/100

## Status

✅ **Passed Tests:** ${auditResults.passed.length}
⚠️  **Warnings:** ${auditResults.warnings.length}
❌ **Issues:** ${auditResults.issues.length}

## Passed

${auditResults.passed.map((p) => `- ${p}`).join('\n')}

## Issues

${auditResults.issues.length > 0 ? auditResults.issues.map((i) => `- ${i}`).join('\n') : 'None'}

## Warnings

${auditResults.warnings.length > 0 ? auditResults.warnings.map((w) => `- ${w}`).join('\n') : 'None'}

## Recommendations

${auditResults.recommendations.map((r) => `- ${r}`).join('\n')}

---
Generated by Supabase Security Audit Script (Session 11)
`

  fs.writeFileSync('SUPABASE_AUDIT_REPORT.md', reportMd)
  log.success('Report saved to SUPABASE_AUDIT_REPORT.md')

  return auditResults.scores.overall >= 80
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log(`\n${colors.bold}${colors.cyan}MyDispatch - Supabase Security Audit${colors.reset}`)
  console.log(`Session 11 - Multi-Tenant & RLS Validation`)
  console.log('='.repeat(60))

  try {
    await auditRLSPolicies()
    await auditAPIRoutes()
    await auditEdgeFunctions()
    await auditEnvironment()
    await auditMiddleware()
    await auditWebhooks()
    await auditSchema()

    const passed = generateReport()

    console.log(`\n${colors.bold}=== FINAL STATUS ===${colors.reset}`)
    if (passed) {
      log.success(`Production-Ready: Overall Score ${auditResults.scores.overall}/100`)
      process.exit(0)
    } else {
      log.warn(`Issues Found: Overall Score ${auditResults.scores.overall}/100`)
      console.log(`\nReview SUPABASE_AUDIT_REPORT.md for details.`)
      process.exit(1)
    }
  } catch (error) {
    log.error('Audit failed with error:')
    console.error(error)
    process.exit(1)
  }
}

main()
