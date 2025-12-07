/**
 * MYDISPATCH DEVELOPER TOOLS
 * ==========================
 * Zentrale Entwicklerwerkzeuge für Debugging, Logging und Monitoring
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

import { ENV } from './app-config'

// =============================================================================
// LOGGER
// =============================================================================

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  timestamp: string
  level: LogLevel
  category: string
  message: string
  data?: unknown
}

const LOG_COLORS = {
  debug: '\x1b[36m', // Cyan
  info: '\x1b[32m',  // Green
  warn: '\x1b[33m',  // Yellow
  error: '\x1b[31m', // Red
  reset: '\x1b[0m',
}

class Logger {
  private category: string
  private enabled: boolean

  constructor(category: string) {
    this.category = category
    this.enabled = ENV.isDev || process.env.DEBUG === 'true'
  }

  private formatMessage(level: LogLevel, message: string, data?: unknown): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      category: this.category,
      message,
      data,
    }
  }

  private output(level: LogLevel, message: string, data?: unknown): void {
    if (!this.enabled && level === 'debug') return

    const entry = this.formatMessage(level, message, data)
    const prefix = `[${entry.timestamp}] [${entry.category}]`

    if (typeof window === 'undefined') {
      // Server-side
      const color = LOG_COLORS[level]
      const reset = LOG_COLORS.reset
      console[level](`${color}${prefix} ${message}${reset}`, data || '')
    } else {
      // Client-side
      const styles = {
        debug: 'color: #06b6d4',
        info: 'color: #10b981',
        warn: 'color: #f59e0b',
        error: 'color: #ef4444',
      }
      console[level](`%c${prefix} ${message}`, styles[level], data || '')
    }
  }

  debug(message: string, data?: unknown): void {
    this.output('debug', message, data)
  }

  info(message: string, data?: unknown): void {
    this.output('info', message, data)
  }

  warn(message: string, data?: unknown): void {
    this.output('warn', message, data)
  }

  error(message: string, data?: unknown): void {
    this.output('error', message, data)
  }

  // Performance timing
  time(label: string): void {
    if (this.enabled) {
      console.time(`[${this.category}] ${label}`)
    }
  }

  timeEnd(label: string): void {
    if (this.enabled) {
      console.timeEnd(`[${this.category}] ${label}`)
    }
  }
}

/**
 * Erstellt einen Logger für eine Kategorie
 */
export function createLogger(category: string): Logger {
  return new Logger(category)
}

// =============================================================================
// PERFORMANCE MONITORING
// =============================================================================

interface PerformanceMetric {
  name: string
  startTime: number
  endTime?: number
  duration?: number
  metadata?: Record<string, unknown>
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric> = new Map()

  start(name: string, metadata?: Record<string, unknown>): void {
    this.metrics.set(name, {
      name,
      startTime: performance.now(),
      metadata,
    })
  }

  end(name: string): number | null {
    const metric = this.metrics.get(name)
    if (!metric) return null

    metric.endTime = performance.now()
    metric.duration = metric.endTime - metric.startTime

    if (ENV.isDev) {
      console.log(`[Perf] ${name}: ${metric.duration.toFixed(2)}ms`)
    }

    return metric.duration
  }

  measure<T>(name: string, fn: () => T): T {
    this.start(name)
    const result = fn()
    this.end(name)
    return result
  }

  async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.start(name)
    const result = await fn()
    this.end(name)
    return result
  }

  getMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values())
  }

  clear(): void {
    this.metrics.clear()
  }
}

export const perf = new PerformanceMonitor()

// =============================================================================
// ERROR TRACKING
// =============================================================================

interface TrackedError {
  id: string
  timestamp: string
  message: string
  stack?: string
  context?: Record<string, unknown>
  url?: string
  userAgent?: string
}

class ErrorTracker {
  private errors: TrackedError[] = []
  private maxErrors = 100

  track(error: Error, context?: Record<string, unknown>): string {
    const id = `err_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`

    const tracked: TrackedError = {
      id,
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      context,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    }

    this.errors.push(tracked)

    // Limit stored errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors)
    }

    // Log to console in development
    if (ENV.isDev) {
      console.error(`[ErrorTracker] ${id}:`, error, context)
    }

    return id
  }

  getErrors(): TrackedError[] {
    return [...this.errors]
  }

  getError(id: string): TrackedError | undefined {
    return this.errors.find(e => e.id === id)
  }

  clear(): void {
    this.errors = []
  }
}

export const errorTracker = new ErrorTracker()

// =============================================================================
// DEBUG UTILITIES
// =============================================================================

/**
 * Wrapper für try-catch mit automatischem Error-Tracking
 */
export async function tryCatch<T>(
  fn: () => Promise<T>,
  context?: Record<string, unknown>
): Promise<[T, null] | [null, Error]> {
  try {
    const result = await fn()
    return [result, null]
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    errorTracker.track(err, context)
    return [null, err]
  }
}

/**
 * Synchrone Version von tryCatch
 */
export function tryCatchSync<T>(
  fn: () => T,
  context?: Record<string, unknown>
): [T, null] | [null, Error] {
  try {
    const result = fn()
    return [result, null]
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    errorTracker.track(err, context)
    return [null, err]
  }
}

/**
 * Debounce-Funktion
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Throttle-Funktion
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Retry mit exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number
    baseDelay?: number
    maxDelay?: number
    onRetry?: (attempt: number, error: Error) => void
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    maxDelay = 10000,
    onRetry,
  } = options

  let lastError: Error

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      if (attempt === maxRetries) {
        throw lastError
      }

      const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay)

      if (onRetry) {
        onRetry(attempt + 1, lastError)
      }

      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  throw lastError!
}

/**
 * Deep clone eines Objekts
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T
  }

  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item)) as unknown as T
  }

  const cloned = {} as T
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key])
    }
  }

  return cloned
}

/**
 * Deep merge von Objekten
 */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  ...sources: Partial<T>[]
): T {
  const result = deepClone(target)

  for (const source of sources) {
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        const targetValue = result[key]
        const sourceValue = source[key]

        if (
          typeof targetValue === 'object' &&
          targetValue !== null &&
          typeof sourceValue === 'object' &&
          sourceValue !== null &&
          !Array.isArray(targetValue) &&
          !Array.isArray(sourceValue)
        ) {
          result[key] = deepMerge(
            targetValue as Record<string, unknown>,
            sourceValue as Record<string, unknown>
          ) as T[Extract<keyof T, string>]
        } else if (sourceValue !== undefined) {
          result[key] = sourceValue as T[Extract<keyof T, string>]
        }
      }
    }
  }

  return result
}

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  createLogger,
  perf,
  errorTracker,
  tryCatch,
  tryCatchSync,
  debounce,
  throttle,
  retry,
  deepClone,
  deepMerge,
}
