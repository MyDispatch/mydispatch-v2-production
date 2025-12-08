/**
 * Base Cron Handler mit Error Recovery & Notifications
 * Standard-Implementierung für alle Cron-Jobs
 */

import { globalLogger } from "@/lib/logging/structured-logger"
import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"
import { RetryPolicies } from "@/lib/resilience/retry-policy"
import { globalHealthMonitor } from "@/lib/resilience/health-monitor"

export interface CronJobConfig {
  name: string
  maxRetries?: number
  retryBackoffMs?: number
  timeoutMs?: number
  notifyOnError?: boolean
  notifyOnSuccess?: boolean
  criticalJob?: boolean
}

export interface CronJobResult {
  jobName: string
  success: boolean
  attempt: number
  duration: number
  timestamp: Date
  error?: string
  data?: any
  circuitBreaker?: string
}

/**
 * Basis-Klasse für alle Cron-Jobs
 */
export abstract class BaseCronHandler {
  protected config: Required<CronJobConfig>
  protected logger = globalLogger
  protected retryPolicy: any
  protected circuitBreaker: any

  constructor(config: CronJobConfig) {
    this.config = {
      name: config.name,
      maxRetries: config.maxRetries ?? 2,
      retryBackoffMs: config.retryBackoffMs ?? 2000,
      timeoutMs: config.timeoutMs ?? 50000, // < 60s Vercel Limit
      notifyOnError: config.notifyOnError ?? true,
      notifyOnSuccess: config.notifyOnSuccess ?? false,
      criticalJob: config.criticalJob ?? false,
    }

    // Circuit Breaker für diesen Job
    this.circuitBreaker = CircuitBreakerRegistry.register(`cron-${config.name}`, {
      name: `cron-${config.name}`,
      failureThreshold: config.criticalJob ? 2 : 3,
      resetTimeoutMs: 60000,
      timeout: this.config.timeoutMs,
    })

    // Retry Policy
    this.retryPolicy = config.criticalJob
      ? RetryPolicies.critical()
      : RetryPolicies.api()

    this.logger.setContext({
      service: "cron",
      jobName: config.name,
    })
  }

  /**
   * Führe Job mit Error-Recovery & Retry aus
   */
  async executeWithRecovery(): Promise<CronJobResult> {
    const startTime = Date.now()

    try {
      // Health Check durchführen
      const healthStatus = await this.performHealthCheck()
      if (!healthStatus && this.config.criticalJob) {
        throw new Error(
          "Critical service unhealthy, job cannot proceed safely"
        )
      }

      let lastError: Error | null = null

      for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
        try {
          this.logger.info(`Cron job "${this.config.name}" attempt ${attempt}`)

          // Hauptjob-Logik
          const result = await this.executeWithTimeout()

          const duration = Date.now() - startTime

          // Success
          if (this.config.notifyOnSuccess) {
            await this.notifySuccess(result, attempt, duration)
          }

          this.logger.info(
            `Cron job "${this.config.name}" completed successfully`,
            {
              duration,
              attempt,
            }
          )

          return {
            jobName: this.config.name,
            success: true,
            attempt,
            duration,
            timestamp: new Date(),
            data: result,
          }
        } catch (error) {
          lastError = error as Error
          this.logger.warn(
            `Cron job "${this.config.name}" failed on attempt ${attempt}`,
            {
              error: (error as Error).message,
            }
          )

          // Backoff vor Retry
          if (attempt < this.config.maxRetries) {
            const delayMs = Math.pow(2, attempt - 1) * this.config.retryBackoffMs
            await this.delay(delayMs)
          }
        }
      }

      // Alle Versuche fehlgeschlagen
      const duration = Date.now() - startTime

      if (this.config.notifyOnError) {
        await this.notifyError(lastError, duration)
      }

      this.logger.error(
        `Cron job "${this.config.name}" failed after ${this.config.maxRetries} attempts`,
        lastError,
        {
          duration,
          finalAttempt: this.config.maxRetries,
        }
      )

      return {
        jobName: this.config.name,
        success: false,
        attempt: this.config.maxRetries,
        duration,
        timestamp: new Date(),
        error: lastError?.message,
      }
    } catch (error) {
      const duration = Date.now() - startTime

      this.logger.fatal(
        `Cron job "${this.config.name}" encountered fatal error`,
        error as Error
      )

      if (this.config.notifyOnError) {
        await this.notifyError(error as Error, duration)
      }

      return {
        jobName: this.config.name,
        success: false,
        attempt: 0,
        duration,
        timestamp: new Date(),
        error: `Fatal: ${(error as Error).message}`,
      }
    }
  }

  /**
   * Timeout für Job-Ausführung (Vercel 60s Limit beachten)
   */
  private async executeWithTimeout() {
    return Promise.race([
      this.execute(),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error(`Cron job timeout after ${this.config.timeoutMs}ms`)),
          this.config.timeoutMs
        )
      ),
    ])
  }

  /**
   * Health Check durchführen
   */
  private async performHealthCheck(): Promise<boolean> {
    try {
      const report = globalHealthMonitor.getReport()
      const allHealthy = report.overallHealth

      if (!allHealthy) {
        this.logger.warn("Some services are unhealthy", {
          degraded: report.summary.degradedServices,
          critical: report.summary.criticalIssues,
        })
      }

      return true // Auch wenn degraded, job kann mit Fallback laufen
    } catch (error) {
      this.logger.warn("Health check failed", {
        error: (error as Error).message,
      })
      return true // Fallback: Job läuft auch wenn Health Check fehlschlägt
    }
  }

  /**
   * Job-Logik (muss von Subklasse implementiert werden)
   */
  protected abstract execute(): Promise<any>

  /**
   * Error-Notification (optional überschreiben)
   */
  protected async notifyError(error: Error | null, duration: number): Promise<void> {
    // Default: Nur logging
    this.logger.error(
      `Cron notification: ${this.config.name} failed`,
      error,
      {
        duration,
      }
    )

    // Optional: Slack/Email Notification
    // await this.sendSlackNotification(...)
  }

  /**
   * Success-Notification (optional)
   */
  protected async notifySuccess(
    result: any,
    attempt: number,
    duration: number
  ): Promise<void> {
    this.logger.info(
      `Cron notification: ${this.config.name} succeeded`,
      {
        duration,
        attempt,
      }
    )
  }

  /**
   * Verzögerung (für Retry-Backoff)
   */
  protected async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * Circuit Breaker Status
   */
  protected getCircuitStatus() {
    return this.circuitBreaker.getStatus()
  }
}

/**
 * Response für Vercel Cron
 */
export function createCronResponse(result: CronJobResult) {
  return {
    ok: result.success,
    jobName: result.jobName,
    attempt: result.attempt,
    duration: result.duration,
    timestamp: result.timestamp.toISOString(),
    ...(result.error && { error: result.error }),
    ...(result.data && { data: result.data }),
  }
}

/**
 * Error-Response für Vercel Cron
 */
export function createCronErrorResponse(
  jobName: string,
  error: Error,
  statusCode: number = 500
) {
  globalLogger.error(`Cron job ${jobName} error response`, error)

  return {
    ok: false,
    jobName,
    error: error.message,
    timestamp: new Date().toISOString(),
    statusCode,
  }
}
