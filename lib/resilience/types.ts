/**
 * Resilience Pattern Types - Circuit Breaker, Retry, Health Checks
 * Zentrale Typdefinitionen für fehlertolerante Systeme
 */

export type CircuitBreakerState = "closed" | "open" | "half-open"

export interface CircuitBreakerConfig {
  name: string
  failureThreshold: number // Fehlerzahl bis Circuit öffnet
  resetTimeoutMs: number // Zeit bis Half-Open Versuch
  monitorInterval?: number // Für State Transitions
  successThreshold?: number // Erfolge in Half-Open bis geschlossen
  timeout?: number // Request Timeout in ms
}

export interface CircuitBreakerStatus {
  name: string
  state: CircuitBreakerState
  failureCount: number
  successCount: number
  lastFailureTime: number | null
  lastSuccessTime: number | null
  consecutiveFailures: number
  totalRequests: number
  successRate: number
}

export interface RetryConfig {
  maxRetries: number
  baseBackoffMs: number // Exponential: 2^attempt * baseBackoff
  maxBackoffMs?: number
  jitterFactor?: number // 0-1 für zufällige Verzögerung
  timeoutMs?: number
  retryableErrors?: string[] // Spezifische Error-Typen
}

export interface RetryResult<T> {
  success: boolean
  data?: T
  error?: Error
  attempts: number
  totalDurationMs: number
  lastError?: string
}

export interface HealthCheckConfig {
  name: string
  endpoint?: string
  checkFn?: () => Promise<boolean>
  interval: number
  timeout: number
  expectedStatus?: number | number[]
  headers?: Record<string, string>
  fallbackValue?: boolean
}

export interface HealthCheckStatus {
  name: string
  healthy: boolean
  lastCheckedAt: Date
  responseTimeMs?: number
  error?: string
  consecutiveFailures: number
  uptime: number // Prozentsatz
}

export interface MCPHealthReport {
  timestamp: Date
  overallHealth: boolean
  servers: Record<string, HealthCheckStatus>
  circuits: Record<string, CircuitBreakerStatus>
  summary: {
    totalServers: number
    healthyServers: number
    degradedServices: string[]
    criticalIssues: string[]
  }
}

export interface BulkheadConfig {
  name: string
  maxConcurrent: number // Parallel requests
  maxQueueSize?: number
  timeoutMs?: number
}

export interface BulkheadMetrics {
  name: string
  activeRequests: number
  queuedRequests: number
  totalRequests: number
  rejectedRequests: number
  averageDurationMs: number
}

export interface ResilientOperationResult<T> {
  success: boolean
  data?: T
  error?: string
  duration: number
  timestamp: Date
  circuitState?: CircuitBreakerState
  retryCount?: number
  fallbackUsed?: boolean
}

export interface FallbackResponse<T> {
  data: T
  isLocal: boolean // True wenn lokale Fallback, False wenn echter Response
  source: "primary" | "fallback" | "local"
  timestamp: Date
}
