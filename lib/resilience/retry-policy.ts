/**
 * Retry Policy & Exponential Backoff
 * Intelligente Wiederholung mit exponentiellen Verzögerungen
 */

import { RetryConfig, RetryResult } from "./types"

export class RetryPolicy {
  private config: Required<RetryConfig>

  constructor(config: RetryConfig) {
    this.config = {
      ...config,
      maxBackoffMs: config.maxBackoffMs ?? 30000,
      jitterFactor: config.jitterFactor ?? 0.1,
      retryableErrors: config.retryableErrors ?? [
        "TimeoutError",
        "NetworkError",
        "ECONNREFUSED",
        "ECONNRESET",
        "ETIMEDOUT",
      ],
    }
  }

  /**
   * Führt Funktion mit Retry-Logik aus
   */
  async execute<T>(fn: () => Promise<T>): Promise<RetryResult<T>> {
    const startTime = Date.now()
    let lastError: Error | undefined

    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        const data = await this.executeWithTimeout(fn)
        const duration = Date.now() - startTime

        return {
          success: true,
          data,
          attempts: attempt,
          totalDurationMs: duration,
        }
      } catch (error) {
        lastError = error as Error

        // Fehler prüfen - ist er retry-würdig?
        if (!this.isRetryable(error)) {
          throw error
        }

        // Nicht letzer Versuch - warten
        if (attempt < this.config.maxRetries) {
          const delayMs = this.calculateBackoff(attempt)
          await this.delay(delayMs)
        }
      }
    }

    const duration = Date.now() - startTime
    return {
      success: false,
      error: lastError,
      attempts: this.config.maxRetries,
      totalDurationMs: duration,
      lastError: lastError?.message,
    }
  }

  /**
   * Mit Timeout für jeden Versuch
   */
  private async executeWithTimeout<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.config.timeoutMs) {
      return fn()
    }

    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Timeout after ${this.config.timeoutMs}ms`)),
          this.config.timeoutMs
        )
      ),
    ])
  }

  /**
   * Exponential Backoff mit Jitter
   * Verhindert "Thundering Herd" Problem
   */
  private calculateBackoff(attemptNumber: number): number {
    const exponential = Math.pow(2, attemptNumber - 1) * this.config.baseBackoffMs
    const capped = Math.min(exponential, this.config.maxBackoffMs)

    // Jitter hinzufügen (±10% default)
    const jitter = capped * this.config.jitterFactor
    const randomJitter = (Math.random() - 0.5) * 2 * jitter
    return Math.max(0, capped + randomJitter)
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * Ist dieser Fehler würdig zu retried?
   */
  private isRetryable(error: any): boolean {
    const errorStr = error?.toString() || ""
    const errorName = error?.name || ""
    const errorCode = error?.code || ""

    // Whitelist-basiert
    return this.config.retryableErrors.some(
      (retryable) =>
        errorStr.includes(retryable) ||
        errorName === retryable ||
        errorCode === retryable
    )
  }
}

/**
 * Verzweigtes Retry-Verhalten für verschiedene Fehlertypen
 */
export class AdaptiveRetryPolicy extends RetryPolicy {
  private errorStrategies = new Map<string, RetryConfig>()

  registerErrorStrategy(errorType: string, config: RetryConfig): void {
    this.errorStrategies.set(errorType, config)
  }

  /**
   * Bestimmt Retry-Strategie basierend auf Fehlertyp
   */
  async executeAdaptive<T>(fn: () => Promise<T>): Promise<RetryResult<T>> {
    const startTime = Date.now()
    let lastError: Error | undefined
    let currentConfig = this.config

    for (let attempt = 1; attempt <= currentConfig.maxRetries; attempt++) {
      try {
        const data = await this.executeWithTimeout(fn)
        return {
          success: true,
          data,
          attempts: attempt,
          totalDurationMs: Date.now() - startTime,
        }
      } catch (error) {
        lastError = error as Error

        // Strategie aktualisieren basierend auf Fehlertyp
        const strategy = this.errorStrategies.get((error as any)?.code)
        if (strategy) {
          currentConfig = {
            ...this.config,
            ...strategy,
          }
        }

        if (attempt < currentConfig.maxRetries) {
          const delayMs = this.calculateBackoff(attempt)
          await this.delay(delayMs)
        }
      }
    }

    return {
      success: false,
      error: lastError,
      attempts: currentConfig.maxRetries,
      totalDurationMs: Date.now() - startTime,
      lastError: lastError?.message,
    }
  }

  private async executeWithTimeout<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.config.timeoutMs) {
      return fn()
    }

    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Timeout after ${this.config.timeoutMs}ms`)),
          this.config.timeoutMs
        )
      ),
    ])
  }

  private calculateBackoff(attemptNumber: number): number {
    const exponential = Math.pow(2, attemptNumber - 1) * this.config.baseBackoffMs
    const capped = Math.min(exponential, this.config.maxBackoffMs!)
    const jitter = capped * this.config.jitterFactor!
    const randomJitter = (Math.random() - 0.5) * 2 * jitter
    return Math.max(0, capped + randomJitter)
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  get config(): Required<RetryConfig> {
    return this.config
  }
}

/**
 * Vordefinierte Retry-Richtlinien für verschiedene Szenarien
 */
export const RetryPolicies = {
  /**
   * Schnelle Wiederholung für Netzwerkfehler
   */
  network: () =>
    new RetryPolicy({
      maxRetries: 3,
      baseBackoffMs: 500,
      maxBackoffMs: 5000,
      timeoutMs: 10000,
    }),

  /**
   * Langsame Wiederholung für Rate Limiting
   */
  rateLimited: () =>
    new RetryPolicy({
      maxRetries: 5,
      baseBackoffMs: 2000,
      maxBackoffMs: 30000,
      timeoutMs: 30000,
    }),

  /**
   * Aggressive Wiederholung für kritische Operationen
   */
  critical: () =>
    new RetryPolicy({
      maxRetries: 5,
      baseBackoffMs: 1000,
      maxBackoffMs: 20000,
      timeoutMs: 15000,
    }),

  /**
   * Minimale Wiederholung für unkritische Operationen
   */
  minimal: () =>
    new RetryPolicy({
      maxRetries: 1,
      baseBackoffMs: 100,
      maxBackoffMs: 500,
      timeoutMs: 5000,
    }),

  /**
   * API-Calls (moderat)
   */
  api: () =>
    new RetryPolicy({
      maxRetries: 3,
      baseBackoffMs: 1000,
      maxBackoffMs: 10000,
      timeoutMs: 30000,
    }),
}
