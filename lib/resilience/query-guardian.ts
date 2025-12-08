import { StructuredLogger } from '@/lib/logging/structured-logger'
import type { SupabaseClient } from '@supabase/supabase-js'

interface QueryGuardianConfig {
  defaultTimeout: number // ms
  slowQueryThreshold: number // ms
  enableSlowQueryLogging: boolean
}

interface QueryMetrics {
  totalQueries: number
  totalTimeout: number
  totalSuccess: number
  totalErrors: number
  avgDuration: number
  slowQueries: number
}

/**
 * Query Guardian - Prevents long-running queries from blocking connections
 * Implements timeouts and slow query detection
 */
export class QueryGuardian {
  private readonly logger: StructuredLogger
  private readonly config: QueryGuardianConfig
  private metrics: QueryMetrics = {
    totalQueries: 0,
    totalTimeout: 0,
    totalSuccess: 0,
    totalErrors: 0,
    avgDuration: 0,
    slowQueries: 0,
  }
  private durations: number[] = []

  constructor(config: Partial<QueryGuardianConfig> = {}) {
    this.logger = new StructuredLogger('QueryGuardian')
    this.config = {
      defaultTimeout: config.defaultTimeout ?? 30000, // 30s
      slowQueryThreshold: config.slowQueryThreshold ?? 5000, // 5s
      enableSlowQueryLogging: config.enableSlowQueryLogging ?? true,
    }

    this.logger.info('Query Guardian initialized', { config: this.config })
  }

  /**
   * Execute query with timeout protection
   */
  async executeWithTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number = this.config.defaultTimeout,
    operationName: string = 'unknown'
  ): Promise<T> {
    const startTime = Date.now()
    this.metrics.totalQueries++

    let timeoutHandle: NodeJS.Timeout | null = null

    try {
      const result = await Promise.race<T>([
        operation(),
        new Promise<T>((_, reject) => {
          timeoutHandle = setTimeout(() => {
            reject(new Error(`Query timeout after ${timeoutMs}ms: ${operationName}`))
          }, timeoutMs)
        }),
      ])

      if (timeoutHandle) clearTimeout(timeoutHandle)

      const duration = Date.now() - startTime
      this.recordSuccess(duration, operationName)

      if (duration > this.config.slowQueryThreshold) {
        this.metrics.slowQueries++
        if (this.config.enableSlowQueryLogging) {
          this.logger.warn('Slow query detected', {
            operation: operationName,
            duration,
            threshold: this.config.slowQueryThreshold,
          })
        }
      }

      return result
    } catch (error) {
      if (timeoutHandle) clearTimeout(timeoutHandle)

      const duration = Date.now() - startTime
      const isTimeout = error instanceof Error && error.message.includes('Query timeout')

      if (isTimeout) {
        this.metrics.totalTimeout++
        this.logger.error('Query timeout', {
          operation: operationName,
          timeout: timeoutMs,
          duration,
        })
      } else {
        this.metrics.totalErrors++
        this.logger.error('Query execution error', {
          operation: operationName,
          error: error instanceof Error ? error.message : String(error),
          duration,
        })
      }

      throw error
    }
  }

  /**
   * Execute multiple queries in parallel with timeout protection
   */
  async executeBatch<T>(
    operations: Array<{
      name: string
      fn: () => Promise<T>
      timeout?: number
    }>,
    options: { abortOnFirstError?: boolean } = {}
  ): Promise<Array<{ success: boolean; result?: T; error?: Error; name: string }>> {
    const results = await Promise.allSettled(
      operations.map((op) =>
        this.executeWithTimeout(op.fn, op.timeout, op.name).then((result) => ({
          success: true,
          result,
          name: op.name,
        }))
      )
    )

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value
      } else {
        return {
          success: false,
          error: result.reason,
          name: operations[index]!.name,
        }
      }
    })
  }

  /**
   * Get query execution metrics
   */
  getMetrics(): QueryMetrics {
    return { ...this.metrics }
  }

  /**
   * Record successful query execution
   */
  private recordSuccess(duration: number, operationName: string): void {
    this.metrics.totalSuccess++
    this.durations.push(duration)

    // Keep only last 1000 durations for avg calculation
    if (this.durations.length > 1000) {
      this.durations.shift()
    }

    this.metrics.avgDuration = this.durations.reduce((a, b) => a + b, 0) / this.durations.length
  }

  /**
   * Reset metrics
   */
  resetMetrics(): void {
    this.metrics = {
      totalQueries: 0,
      totalTimeout: 0,
      totalSuccess: 0,
      totalErrors: 0,
      avgDuration: 0,
      slowQueries: 0,
    }
    this.durations = []
  }

  /**
   * Get slow query ratio
   */
  getSlowQueryRatio(): number {
    if (this.metrics.totalQueries === 0) return 0
    return (this.metrics.slowQueries / this.metrics.totalQueries) * 100
  }

  /**
   * Get timeout ratio
   */
  getTimeoutRatio(): number {
    if (this.metrics.totalQueries === 0) return 0
    return (this.metrics.totalTimeout / this.metrics.totalQueries) * 100
  }

  /**
   * Get error ratio
   */
  getErrorRatio(): number {
    if (this.metrics.totalQueries === 0) return 0
    return ((this.metrics.totalTimeout + this.metrics.totalErrors) / this.metrics.totalQueries) * 100
  }
}

// Global instance
let globalGuardian: QueryGuardian | null = null

/**
 * Get or create global query guardian
 */
export function getQueryGuardian(config?: Partial<QueryGuardianConfig>): QueryGuardian {
  if (!globalGuardian) {
    globalGuardian = new QueryGuardian(config)
  }
  return globalGuardian
}

/**
 * Wrap Supabase client to add query timeouts
 */
export function wrapSupabaseWithQueryGuardian<T extends Record<string, any>>(
  supabase: T,
  guardian: QueryGuardian,
  defaultTimeout?: number
): T {
  const fromHandler = {
    get(target: any, prop: string) {
      return function (table: string) {
        const original = target[prop](table)

        return {
          select: (...args: any[]) => {
            const promise = original.select(...args)
            return {
              then: (onFulfilled: any, onRejected?: any) => {
                return guardian
                  .executeWithTimeout(
                    () => promise,
                    defaultTimeout,
                    `select from ${table}`
                  )
                  .then(onFulfilled, onRejected)
              },
              catch: (onRejected: any) => {
                return guardian
                  .executeWithTimeout(
                    () => promise,
                    defaultTimeout,
                    `select from ${table}`
                  )
                  .catch(onRejected)
              },
            }
          },
          insert: (...args: any[]) => {
            const promise = original.insert(...args)
            return {
              then: (onFulfilled: any, onRejected?: any) => {
                return guardian
                  .executeWithTimeout(
                    () => promise,
                    defaultTimeout,
                    `insert into ${table}`
                  )
                  .then(onFulfilled, onRejected)
              },
              catch: (onRejected: any) => {
                return guardian
                  .executeWithTimeout(
                    () => promise,
                    defaultTimeout,
                    `insert into ${table}`
                  )
                  .catch(onRejected)
              },
            }
          },
        }
      }
    },
  }

  return new Proxy(supabase, fromHandler) as T
}
