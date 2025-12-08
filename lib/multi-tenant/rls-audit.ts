import { StructuredLogger } from '@/lib/logging/structured-logger'
import type { SupabaseClient } from '@supabase/supabase-js'

const logger = new StructuredLogger('RLSAudit')

/**
 * RLS (Row Level Security) Policy Audit
 * Ensures all tables have proper company_id isolation
 */

interface TableInfo {
  tableName: string
  hasCompanyIdColumn: boolean
  hasRLSEnabled: boolean
  rlsPolicies: RLSPolicy[]
}

interface RLSPolicy {
  name: string
  action: string
  definition: string
  roles: string[]
}

interface AuditResult {
  timestamp: number
  totalTables: number
  tablesWithoutRLS: TableInfo[]
  tablesWithoutCompanyId: TableInfo[]
  recommendations: string[]
}

/**
 * Audit RLS policies for multi-tenant data isolation
 */
export async function auditRLSPolicies(supabase: SupabaseClient): Promise<AuditResult> {
  const result: AuditResult = {
    timestamp: Date.now(),
    totalTables: 0,
    tablesWithoutRLS: [],
    tablesWithoutCompanyId: [],
    recommendations: [],
  }

  try {
    // Get all tables in public schema
    const { data: tables, error: tablesError } = await supabase.rpc('get_tables_info', {})

    if (tablesError) {
      logger.error('Failed to fetch tables', { error: tablesError })
      return result
    }

    if (!tables || !Array.isArray(tables)) {
      return result
    }

    result.totalTables = tables.length

    // System tables to skip
    const systemTables = new Set(['pg_*', 'information_schema', 'auth', 'realtime'])

    for (const table of tables) {
      const tableName = (table as any).table_name
      const schemaName = (table as any).table_schema

      // Skip system tables
      if (Array.from(systemTables).some((pattern) => tableName?.match(new RegExp(pattern)))) {
        continue
      }

      if (schemaName !== 'public') {
        continue
      }

      const tableInfo: TableInfo = {
        tableName,
        hasCompanyIdColumn: false,
        hasRLSEnabled: false,
        rlsPolicies: [],
      }

      // Check if table has company_id column
      const { data: columns } = await supabase.rpc('get_table_columns', {
        table_name: tableName,
      })

      if (columns && Array.isArray(columns)) {
        tableInfo.hasCompanyIdColumn = columns.some(
          (col: any) => col.column_name === 'company_id' && col.data_type === 'uuid'
        )
      }

      // Check if RLS is enabled
      const { data: rlsStatus } = await supabase.rpc('check_rls_enabled', {
        table_name: tableName,
      })

      tableInfo.hasRLSEnabled = rlsStatus?.[0]?.rls_enabled ?? false

      // Get RLS policies
      const { data: policies } = await supabase.rpc('get_rls_policies', {
        table_name: tableName,
      })

      if (policies && Array.isArray(policies)) {
        tableInfo.rlsPolicies = (policies as any[]).map((policy) => ({
          name: policy.policy_name,
          action: policy.action,
          definition: policy.policy_definition,
          roles: policy.roles || [],
        }))
      }

      // Add to results if issues detected
      if (!tableInfo.hasRLSEnabled && tableInfo.hasCompanyIdColumn) {
        result.tablesWithoutRLS.push(tableInfo)
        result.recommendations.push(
          `Enable RLS on table '${tableName}' (has company_id column)`
        )
      }

      if (!tableInfo.hasCompanyIdColumn && needsCompanyIdIsolation(tableName)) {
        result.tablesWithoutCompanyId.push(tableInfo)
        result.recommendations.push(
          `Add company_id column to table '${tableName}' for multi-tenant isolation`
        )
      }
    }

    logger.info('RLS audit completed', {
      totalTables: result.totalTables,
      tablesWithoutRLS: result.tablesWithoutRLS.length,
      tablesWithoutCompanyId: result.tablesWithoutCompanyId.length,
      recommendations: result.recommendations.length,
    })
  } catch (error) {
    logger.error('RLS audit failed', { error })
  }

  return result
}

/**
 * Determine if a table needs company_id isolation
 */
function needsCompanyIdIsolation(tableName: string): boolean {
  // Tables that should NOT have company_id
  const publicTables = new Set([
    'cities',
    'countries',
    'vehicle_types',
    'booking_status_types',
    'notification_types',
  ])

  return !publicTables.has(tableName)
}

/**
 * Generate RLS policies for a table
 */
export function generateRLSPolicy(tableName: string, companyIdColumn: string = 'company_id'): string {
  return `
-- Enable RLS on ${tableName}
ALTER TABLE ${tableName} ENABLE ROW LEVEL SECURITY;

-- Select policy: Users can only see their company's data
CREATE POLICY select_own_company ON ${tableName}
  FOR SELECT
  USING (${companyIdColumn} = (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

-- Insert policy: Users can only insert data for their company
CREATE POLICY insert_own_company ON ${tableName}
  FOR INSERT
  WITH CHECK (${companyIdColumn} = (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

-- Update policy: Users can only update their company's data
CREATE POLICY update_own_company ON ${tableName}
  FOR UPDATE
  USING (${companyIdColumn} = (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ))
  WITH CHECK (${companyIdColumn} = (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

-- Delete policy: Users can only delete their company's data
CREATE POLICY delete_own_company ON ${tableName}
  FOR DELETE
  USING (${companyIdColumn} = (
    SELECT company_id FROM profiles WHERE id = auth.uid()
  ));

-- Admin policy: Service role can bypass RLS
CREATE POLICY admin_all ON ${tableName}
  FOR ALL
  USING (auth.role() = 'service_role');
`.trim()
}

/**
 * Detect cross-tenant data leaks
 */
export async function detectDataLeaks(
  supabase: SupabaseClient,
  tableName: string,
  companyIdColumn: string = 'company_id'
): Promise<{ leaked: boolean; count?: number; example?: any }> {
  try {
    // Try to query data without company_id filter
    // This should fail if RLS is properly configured
    const { data, error } = await supabase
      .from(tableName)
      .select('*', { count: 'exact' })
      .limit(1)

    // If we can read data without RLS enforcing company_id, it's a leak
    if (!error && data) {
      return {
        leaked: true,
        count: data.length,
        example: data[0],
      }
    }

    return { leaked: false }
  } catch (error) {
    logger.error('Data leak detection failed', { tableName, error })
    return { leaked: false }
  }
}

/**
 * Validate company_id consistency
 */
export async function validateCompanyIdConsistency(
  supabase: SupabaseClient,
  userId: string,
  companyId: string
): Promise<{ consistent: boolean; issues: string[] }> {
  const issues: string[] = []

  try {
    // Check if user's company_id matches
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', userId)
      .single()

    if (profile?.company_id !== companyId) {
      issues.push(`User company_id mismatch: expected ${companyId}, got ${profile?.company_id}`)
    }

    // Check if company exists
    const { data: company } = await supabase
      .from('companies')
      .select('id')
      .eq('id', companyId)
      .single()

    if (!company) {
      issues.push(`Company ${companyId} not found`)
    }
  } catch (error) {
    issues.push(`Validation error: ${error instanceof Error ? error.message : String(error)}`)
  }

  return {
    consistent: issues.length === 0,
    issues,
  }
}

/**
 * Inject company_id into query automatically
 */
export function injectCompanyId<T extends Record<string, any>>(
  data: T,
  companyId: string
): T {
  // Only add company_id if not already present
  if (!('company_id' in data)) {
    data.company_id = companyId
  }

  return data
}

/**
 * Validate company_id presence in data
 */
export function validateCompanyIdPresence(
  data: Record<string, any>,
  companyId: string
): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!data.company_id) {
    errors.push('company_id is required')
  } else if (data.company_id !== companyId) {
    errors.push(`company_id mismatch: expected ${companyId}, got ${data.company_id}`)
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
