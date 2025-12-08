import { StructuredLogger } from '@/lib/logging/structured-logger'
import type { SupabaseClient } from '@supabase/supabase-js'

const logger = new StructuredLogger('AuditLogger')

/**
 * Audit Log Entry Types
 */
export enum AuditAction {
  // Admin Actions
  USER_CREATE = 'user_create',
  USER_UPDATE = 'user_update',
  USER_DELETE = 'user_delete',
  USER_ROLE_CHANGE = 'user_role_change',
  USER_DISABLE = 'user_disable',

  // Company Actions
  COMPANY_CREATE = 'company_create',
  COMPANY_UPDATE = 'company_update',
  COMPANY_DELETE = 'company_delete',
  SUBSCRIPTION_CHANGE = 'subscription_change',
  SUBSCRIPTION_UPGRADE = 'subscription_upgrade',
  SUBSCRIPTION_DOWNGRADE = 'subscription_downgrade',

  // Financial Actions
  PAYMENT_RECEIVED = 'payment_received',
  PAYMENT_FAILED = 'payment_failed',
  REFUND_ISSUED = 'refund_issued',
  INVOICE_CREATED = 'invoice_created',
  INVOICE_PAID = 'invoice_paid',

  // Data Changes
  DATA_EXPORT = 'data_export',
  DATA_IMPORT = 'data_import',
  BULK_DELETE = 'bulk_delete',

  // Security Events
  LOGIN_ATTEMPT = 'login_attempt',
  LOGIN_FAILED = 'login_failed',
  LOGOUT = 'logout',
  PASSWORD_CHANGED = 'password_changed',
  PASSWORD_RESET = 'password_reset',
  API_KEY_CREATED = 'api_key_created',
  API_KEY_DELETED = 'api_key_deleted',

  // Settings Changes
  SETTINGS_UPDATED = 'settings_updated',
  NOTIFICATION_SETTINGS_UPDATED = 'notification_settings_updated',
  INTEGRATION_ENABLED = 'integration_enabled',
  INTEGRATION_DISABLED = 'integration_disabled',

  // Suspicious Activities
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'unauthorized_access_attempt',
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
}

export interface AuditLogEntry {
  id?: string
  timestamp: number
  action: AuditAction
  actor: {
    userId: string
    email?: string
    ipAddress?: string
    userAgent?: string
  }
  subject: {
    type: 'user' | 'company' | 'booking' | 'driver' | 'vehicle' | 'invoice' | string
    id: string
    display?: string
  }
  company_id: string
  changes?: {
    before?: Record<string, any>
    after?: Record<string, any>
  }
  result: 'success' | 'failure'
  errorMessage?: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  metadata?: Record<string, any>
}

/**
 * Audit Logger - Logs all important actions for compliance and security
 */
export class AuditLogger {
  private readonly logger: StructuredLogger
  private readonly supabase?: SupabaseClient

  constructor(supabase?: SupabaseClient) {
    this.logger = new StructuredLogger('AuditLogger')
    this.supabase = supabase
  }

  /**
   * Log an audit entry
   */
  async log(entry: AuditLogEntry): Promise<void> {
    try {
      // Always log to console logger
      this.logger.info('Audit log', {
        action: entry.action,
        actor: entry.actor.userId,
        subject: entry.subject.id,
        result: entry.result,
        severity: entry.severity,
      })

      // Try to persist to database
      if (this.supabase) {
        await this.persistToDatabase(entry)
      }
    } catch (error) {
      this.logger.error('Failed to log audit entry', {
        error: error instanceof Error ? error.message : String(error),
        action: entry.action,
      })
    }
  }

  /**
   * Persist audit entry to database
   */
  private async persistToDatabase(entry: AuditLogEntry): Promise<void> {
    if (!this.supabase) return

    const dbEntry = {
      action: entry.action,
      actor_user_id: entry.actor.userId,
      actor_email: entry.actor.email,
      actor_ip_address: entry.actor.ipAddress,
      actor_user_agent: entry.actor.userAgent,
      subject_type: entry.subject.type,
      subject_id: entry.subject.id,
      subject_display: entry.subject.display,
      company_id: entry.company_id,
      changes: entry.changes ? JSON.stringify(entry.changes) : null,
      result: entry.result,
      error_message: entry.errorMessage,
      severity: entry.severity,
      metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
      created_at: new Date().toISOString(),
    }

    const { error } = await this.supabase.from('audit_logs').insert([dbEntry])

    if (error) {
      this.logger.warn('Failed to persist audit log to database', {
        error: error.message,
      })
    }
  }

  /**
   * Query audit logs
   */
  async queryLogs(
    filters: {
      companyId?: string
      action?: AuditAction
      actorUserId?: string
      severity?: string
      startDate?: Date
      endDate?: Date
      limit?: number
      offset?: number
    } = {}
  ): Promise<AuditLogEntry[]> {
    if (!this.supabase) return []

    try {
      let query = this.supabase.from('audit_logs').select('*')

      if (filters.companyId) {
        query = query.eq('company_id', filters.companyId)
      }
      if (filters.action) {
        query = query.eq('action', filters.action)
      }
      if (filters.actorUserId) {
        query = query.eq('actor_user_id', filters.actorUserId)
      }
      if (filters.severity) {
        query = query.eq('severity', filters.severity)
      }
      if (filters.startDate) {
        query = query.gte('created_at', filters.startDate.toISOString())
      }
      if (filters.endDate) {
        query = query.lte('created_at', filters.endDate.toISOString())
      }

      query = query.order('created_at', { ascending: false })

      if (filters.limit) {
        query = query.limit(filters.limit)
      }
      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit ?? 20) - 1)
      }

      const { data, error } = await query

      if (error) {
        this.logger.error('Failed to query audit logs', { error: error.message })
        return []
      }

      return (data || []).map((row: any) => ({
        id: row.id,
        timestamp: new Date(row.created_at).getTime(),
        action: row.action,
        actor: {
          userId: row.actor_user_id,
          email: row.actor_email,
          ipAddress: row.actor_ip_address,
          userAgent: row.actor_user_agent,
        },
        subject: {
          type: row.subject_type,
          id: row.subject_id,
          display: row.subject_display,
        },
        company_id: row.company_id,
        changes: row.changes ? JSON.parse(row.changes) : undefined,
        result: row.result,
        errorMessage: row.error_message,
        severity: row.severity,
        metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      }))
    } catch (error) {
      this.logger.error('Audit log query failed', {
        error: error instanceof Error ? error.message : String(error),
      })
      return []
    }
  }

  /**
   * Get audit logs for a user
   */
  async getLogsForUser(userId: string, companyId: string, limit = 50): Promise<AuditLogEntry[]> {
    return this.queryLogs({
      companyId,
      actorUserId: userId,
      limit,
    })
  }

  /**
   * Get audit logs for a company
   */
  async getLogsForCompany(companyId: string, limit = 100, offset = 0): Promise<AuditLogEntry[]> {
    return this.queryLogs({
      companyId,
      limit,
      offset,
    })
  }

  /**
   * Get logs for high severity events
   */
  async getHighSeverityLogs(companyId: string, days = 7): Promise<AuditLogEntry[]> {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    return this.queryLogs({
      companyId,
      severity: 'critical',
      startDate,
    })
  }

  /**
   * Generate audit report for compliance
   */
  async generateComplianceReport(companyId: string, month: Date): Promise<{
    period: string
    companyId: string
    totalEvents: number
    eventsByAction: Record<AuditAction, number>
    eventsBySeverity: Record<string, number>
    suspiciousActivities: AuditLogEntry[]
    failedOperations: AuditLogEntry[]
  }> {
    const startDate = new Date(month)
    startDate.setDate(1)

    const endDate = new Date(month)
    endDate.setMonth(endDate.getMonth() + 1)
    endDate.setDate(0)

    const logs = await this.queryLogs({
      companyId,
      startDate,
      endDate,
      limit: 10000,
    })

    const eventsByAction: Record<string, number> = {}
    const eventsBySeverity: Record<string, number> = {}
    const suspiciousActivities: AuditLogEntry[] = []
    const failedOperations: AuditLogEntry[] = []

    logs.forEach((log) => {
      // Count by action
      eventsByAction[log.action] = (eventsByAction[log.action] ?? 0) + 1

      // Count by severity
      eventsBySeverity[log.severity] = (eventsBySeverity[log.severity] ?? 0) + 1

      // Collect suspicious activities
      if (log.severity === 'critical') {
        suspiciousActivities.push(log)
      }

      // Collect failed operations
      if (log.result === 'failure') {
        failedOperations.push(log)
      }
    })

    return {
      period: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
      companyId,
      totalEvents: logs.length,
      eventsByAction: eventsByAction as Record<AuditAction, number>,
      eventsBySeverity,
      suspiciousActivities: suspiciousActivities.slice(0, 10),
      failedOperations: failedOperations.slice(0, 10),
    }
  }
}

// Global instance
let globalAuditLogger: AuditLogger | null = null

/**
 * Get or create global audit logger
 */
export function getAuditLogger(supabase?: SupabaseClient): AuditLogger {
  if (!globalAuditLogger) {
    globalAuditLogger = new AuditLogger(supabase)
  }
  return globalAuditLogger
}
