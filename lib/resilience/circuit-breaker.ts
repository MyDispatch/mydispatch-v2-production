/**
 * Circuit Breaker Implementation
 * Verhindert Kaskadenfehlschläge durch State-Management (Closed/Open/Half-Open)
 * https://martinfowler.com/bliki/CircuitBreaker.html
 */

import { CircuitBreakerConfig, CircuitBreakerState, CircuitBreakerStatus } from "./types"

export class CircuitBreaker {
  private state: CircuitBreakerState = "closed"
  private failureCount = 0
  private successCount = 0
  private consecutiveFailures = 0
  private lastFailureTime: number | null = null
  private lastSuccessTime: number | null = null
  private totalRequests = 0
  private successfulRequests = 0
  private readonly config: CircuitBreakerConfig

  constructor(config: CircuitBreakerConfig) {
    this.config = {
      ...config,
      successThreshold: config.successThreshold ?? 2,
      monitorInterval: config.monitorInterval ?? 5000,
    }
  }

  /**
   * Führt einen Request mit Circuit-Breaker-Schutz aus
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.totalRequests++

    // State: OPEN - Alle Anfragen sofort ablehnen
    if (this.state === "open") {
      if (this.shouldAttemptReset()) {
        this.state = "half-open"
        this.successCount = 0
      } else {
        throw new CircuitBreakerOpenError(
          `Circuit breaker "${this.config.name}" is OPEN. ` +
          `Will retry after ${this.config.resetTimeoutMs}ms`
        )
      }
    }

    try {
      // Timeout für den Request
      const result = await this.executeWithTimeout(fn)
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure(error)
      throw error
    }
  }

  /**
   * Synchrone Ausführung (wenn keine async nötig)
   */
  executeSync<T>(fn: () => T): T {
    this.totalRequests++

    if (this.state === "open") {
      if (this.shouldAttemptReset()) {
        this.state = "half-open"
        this.successCount = 0
      } else {
        throw new CircuitBreakerOpenError(
          `Circuit breaker "${this.config.name}" is OPEN`
        )
      }
    }

    try {
      const result = fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure(error)
      throw error
    }
  }

  private async executeWithTimeout<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.config.timeout) {
      return fn()
    }

    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Circuit breaker timeout: ${this.config.timeout}ms`)),
          this.config.timeout
        )
      ),
    ])
  }

  private onSuccess(): void {
    this.failureCount = 0
    this.consecutiveFailures = 0
    this.lastSuccessTime = Date.now()
    this.successfulRequests++
    this.successCount++

    // Half-Open → Closed (nach N Erfolgen)
    if (this.state === "half-open") {
      if (this.successCount >= this.config.successThreshold!) {
        this.state = "closed"
        this.successCount = 0
      }
    }
  }

  private onFailure(error: any): void {
    this.failureCount++
    this.consecutiveFailures++
    this.lastFailureTime = Date.now()

    // Closed → Open (nach N Fehlern)
    if (this.failureCount >= this.config.failureThreshold) {
      this.state = "open"
    }

    // Half-Open → Open (sofort bei Fehler)
    if (this.state === "half-open") {
      this.state = "open"
      this.failureCount = 0
      this.successCount = 0
    }
  }

  private shouldAttemptReset(): boolean {
    if (!this.lastFailureTime) return false
    const elapsed = Date.now() - this.lastFailureTime
    return elapsed >= this.config.resetTimeoutMs
  }

  /**
   * Status Abfrage für Monitoring
   */
  getStatus(): CircuitBreakerStatus {
    return {
      name: this.config.name,
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      consecutiveFailures: this.consecutiveFailures,
      totalRequests: this.totalRequests,
      successRate: this.totalRequests > 0
        ? (this.successfulRequests / this.totalRequests) * 100
        : 100,
    }
  }

  /**
   * Circuit-Breaker zurücksetzen (für Testing oder manuelle Recovery)
   */
  reset(): void {
    this.state = "closed"
    this.failureCount = 0
    this.successCount = 0
    this.consecutiveFailures = 0
    this.lastFailureTime = null
    this.lastSuccessTime = null
  }

  /**
   * State abfragen
   */
  getState(): CircuitBreakerState {
    return this.state
  }

  /**
   * Ist Circuit offen?
   */
  isOpen(): boolean {
    return this.state === "open" && !this.shouldAttemptReset()
  }

  /**
   * Healthcheck für Circuit selbst
   */
  isHealthy(): boolean {
    const successRate = this.successRate
    return this.state !== "open" && successRate >= 50
  }

  get successRate(): number {
    if (this.totalRequests === 0) return 100
    return (this.successfulRequests / this.totalRequests) * 100
  }
}

/**
 * Circuit Breaker geöffnet - Service nicht verfügbar
 */
export class CircuitBreakerOpenError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "CircuitBreakerOpenError"
  }
}

/**
 * Registry für alle Circuit Breaker in der App
 */
export class CircuitBreakerRegistry {
  private static breakers = new Map<string, CircuitBreaker>()

  static register(name: string, config: CircuitBreakerConfig): CircuitBreaker {
    if (this.breakers.has(name)) {
      return this.breakers.get(name)!
    }

    const breaker = new CircuitBreaker(config)
    this.breakers.set(name, breaker)
    return breaker
  }

  static get(name: string): CircuitBreaker | undefined {
    return this.breakers.get(name)
  }

  static getAll(): Record<string, CircuitBreakerStatus> {
    const result: Record<string, CircuitBreakerStatus> = {}
    for (const [name, breaker] of this.breakers) {
      result[name] = breaker.getStatus()
    }
    return result
  }

  static reset(name?: string): void {
    if (name) {
      this.breakers.get(name)?.reset()
    } else {
      for (const breaker of this.breakers.values()) {
        breaker.reset()
      }
    }
  }

  static resetAll(): void {
    this.reset()
  }

  static getMetrics() {
    const metrics: Record<string, any> = {}
    for (const [name, breaker] of this.breakers) {
      const status = breaker.getStatus()
      metrics[name] = {
        state: status.state,
        successRate: status.successRate.toFixed(2) + "%",
        totalRequests: status.totalRequests,
        failureCount: status.failureCount,
      }
    }
    return metrics
  }
}
