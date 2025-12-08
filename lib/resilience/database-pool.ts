import { StructuredLogger } from '@/lib/logging/structured-logger'
import type { SupabaseClient } from '@supabase/supabase-js'

interface PoolConfig {
  minConnections: number
  maxConnections: number
  idleTimeout: number // ms
  acquireTimeout: number // ms
  connectionTestTimeout: number // ms
}

interface ConnectionMetrics {
  totalAcquired: number
  totalReleased: number
  activeConnections: number
  waitingRequests: number
  avgAcquireTime: number
  errors: number
}

/**
 * Database Connection Pool Manager
 * Manages Supabase connection pooling with health checks and recovery
 */
export class DatabaseConnectionPool {
  private readonly logger: StructuredLogger
  private readonly config: PoolConfig
  private activeConnections = 0
  private waitingQueue: Array<{
    resolve: () => void
    reject: (error: Error) => void
    timestamp: number
  }> = []
  private metrics: ConnectionMetrics = {
    totalAcquired: 0,
    totalReleased: 0,
    activeConnections: 0,
    waitingRequests: 0,
    avgAcquireTime: 0,
    errors: 0,
  }
  private acquireTimes: number[] = []
  private healthCheckInterval: NodeJS.Timeout | null = null

  constructor(config: Partial<PoolConfig> = {}) {
    this.logger = new StructuredLogger('DatabasePool')
    this.config = {
      minConnections: config.minConnections ?? 2,
      maxConnections: config.maxConnections ?? 20,
      idleTimeout: config.idleTimeout ?? 30000, // 30s
      acquireTimeout: config.acquireTimeout ?? 10000, // 10s
      connectionTestTimeout: config.connectionTestTimeout ?? 5000, // 5s
    }

    this.logger.info('Database connection pool initialized', {
      config: this.config,
    })
  }

  /**
   * Acquire a connection from the pool
   */
  async acquireConnection(): Promise<void> {
    const startTime = Date.now()

    // If we have capacity, acquire immediately
    if (this.activeConnections < this.config.maxConnections) {
      this.activeConnections++
      this.metrics.totalAcquired++
      this.metrics.activeConnections = this.activeConnections

      const acquireTime = Date.now() - startTime
      this.acquireTimes.push(acquireTime)
      if (this.acquireTimes.length > 100) {
        this.acquireTimes.shift()
      }
      this.metrics.avgAcquireTime =
        this.acquireTimes.reduce((a, b) => a + b, 0) / this.acquireTimes.length

      return
    }

    // Otherwise, queue the request
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        // Remove from queue
        const index = this.waitingQueue.findIndex((r) => r.resolve === resolve)
        if (index > -1) {
          this.waitingQueue.splice(index, 1)
        }

        this.metrics.errors++
        const error = new Error(
          `Connection acquire timeout (${this.config.acquireTimeout}ms) - pool at capacity`
        )

        this.logger.error('Connection acquire timeout', {
          activeConnections: this.activeConnections,
          maxConnections: this.config.maxConnections,
          waitingRequests: this.waitingQueue.length,
        })

        reject(error)
      }, this.config.acquireTimeout)

      this.waitingQueue.push({
        resolve: () => {
          clearTimeout(timeout)
          this.activeConnections++
          this.metrics.totalAcquired++
          this.metrics.activeConnections = this.activeConnections
          resolve()
        },
        reject: (error) => {
          clearTimeout(timeout)
          reject(error)
        },
        timestamp: Date.now(),
      })

      this.metrics.waitingRequests = this.waitingQueue.length
    })
  }

  /**
   * Release a connection back to the pool
   */
  async releaseConnection(): Promise<void> {
    if (this.activeConnections <= 0) {
      this.logger.warn('Attempted to release connection when none active')
      return
    }

    this.activeConnections--
    this.metrics.totalReleased++
    this.metrics.activeConnections = this.activeConnections

    // If there are waiting requests, grant the next one
    if (this.waitingQueue.length > 0) {
      const next = this.waitingQueue.shift()
      if (next) {
        try {
          next.resolve()
        } catch (error) {
          this.metrics.errors++
          this.logger.error('Error resolving queued connection request', { error })
        }
      }
    }

    this.metrics.waitingRequests = this.waitingQueue.length
  }

  /**
   * Test database connectivity
   */
  async testConnection(supabase: SupabaseClient): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), this.config.connectionTestTimeout)

      const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true })

      clearTimeout(timeout)

      if (error) {
        this.logger.warn('Connection test failed', { error: error.message })
        return false
      }

      return true
    } catch (error) {
      this.logger.error('Connection test error', { error })
      return false
    }
  }

  /**
   * Start periodic health checks
   */
  startHealthChecks(supabase: SupabaseClient, interval = 60000): void {
    if (this.healthCheckInterval) {
      return
    }

    this.healthCheckInterval = setInterval(async () => {
      try {
        const isHealthy = await this.testConnection(supabase)

        if (!isHealthy) {
          this.logger.warn('Database connection unhealthy', {
            activeConnections: this.activeConnections,
            waitingRequests: this.waitingQueue.length,
          })
        }
      } catch (error) {
        this.logger.error('Health check failed', { error })
      }
    }, interval)
  }

  /**
   * Stop health checks
   */
  stopHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
      this.healthCheckInterval = null
    }
  }

  /**
   * Get current pool metrics
   */
  getMetrics(): ConnectionMetrics {
    return { ...this.metrics }
  }

  /**
   * Reset metrics
   */
  resetMetrics(): void {
    this.metrics = {
      totalAcquired: 0,
      totalReleased: 0,
      activeConnections: this.activeConnections,
      waitingRequests: this.waitingQueue.length,
      avgAcquireTime: 0,
      errors: 0,
    }
    this.acquireTimes = []
  }

  /**
   * Drain the pool (wait for all connections to be released)
   */
  async drain(): Promise<void> {
    this.logger.info('Draining connection pool', {
      activeConnections: this.activeConnections,
      waitingRequests: this.waitingQueue.length,
    })

    // Wait for all connections to be released
    let attempts = 0
    while (this.activeConnections > 0 && attempts < 100) {
      await new Promise((resolve) => setTimeout(resolve, 50))
      attempts++
    }

    if (this.activeConnections > 0) {
      this.logger.warn('Pool drain timeout - connections still active', {
        activeConnections: this.activeConnections,
      })
    }

    this.stopHealthChecks()
  }
}

// Global instance
let globalPool: DatabaseConnectionPool | null = null

/**
 * Get or create global database connection pool
 */
export function getConnectionPool(config?: Partial<PoolConfig>): DatabaseConnectionPool {
  if (!globalPool) {
    globalPool = new DatabaseConnectionPool(config)
  }
  return globalPool
}

/**
 * Reset global connection pool
 */
export function resetConnectionPool(): void {
  if (globalPool) {
    globalPool.drain().catch(console.error)
    globalPool = null
  }
}
