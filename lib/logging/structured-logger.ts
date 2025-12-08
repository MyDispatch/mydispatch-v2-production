/**
 * Strukturiertes Logging für Produktionsumgebung
 * JSON-formatiert für Vercel Analytics & Log-Aggregation
 */

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal"

export interface LogContext {
  requestId?: string
  userId?: string
  companyId?: string
  sessionId?: string
  service?: string
  environment?: string
  [key: string]: any
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
  metadata?: Record<string, any>
  stack?: string
  duration?: number
}

export interface LogConfig {
  logLevel: LogLevel
  structured: boolean
  includeStackTrace: boolean
  includeContext: boolean
  maskSensitiveData: boolean
}

/**
 * Strukturierter Logger für MCP-Services
 */
export class StructuredLogger {
  private config: LogConfig
  private context: LogContext = {}
  private logBuffer: LogEntry[] = []
  private bufferSize = 100
  private flushInterval = 30000 // 30 Sekunden

  constructor(config: Partial<LogConfig> = {}) {
    this.config = {
      logLevel: "info",
      structured: true,
      includeStackTrace: true,
      includeContext: true,
      maskSensitiveData: true,
      ...config,
    }

    // Periodisches Flushen von gepufferten Logs
    if (typeof setInterval !== "undefined") {
      setInterval(() => this.flush(), this.flushInterval)
    }
  }

  /**
   * Setze globalen Kontext (z.B. User, Company, Request)
   */
  setContext(context: Partial<LogContext>): void {
    this.context = { ...this.context, ...context }
  }

  /**
   * Clearer Kontext (z.B. nach Request)
   */
  clearContext(): void {
    this.context = {}
  }

  /**
   * DEBUG Level Logging
   */
  debug(message: string, metadata?: Record<string, any>): void {
    this.log("debug", message, metadata)
  }

  /**
   * INFO Level Logging
   */
  info(message: string, metadata?: Record<string, any>): void {
    this.log("info", message, metadata)
  }

  /**
   * WARN Level Logging
   */
  warn(message: string, metadata?: Record<string, any>): void {
    this.log("warn", message, metadata)
  }

  /**
   * ERROR Level Logging
   */
  error(message: string, error?: Error | any, metadata?: Record<string, any>): void {
    const errorData = error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      : error

    this.log("error", message, {
      ...metadata,
      error: errorData,
    })
  }

  /**
   * FATAL Level Logging (kritisch)
   */
  fatal(message: string, error?: Error, metadata?: Record<string, any>): void {
    const errorData = error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      : error

    this.log("fatal", message, {
      ...metadata,
      error: errorData,
    })

    // Fatal sollte sofort geflusht werden
    this.flush().catch(console.error)
  }

  /**
   * Zentraler Log-Handler
   */
  private log(
    level: LogLevel,
    message: string,
    metadata?: Record<string, any>
  ): void {
    if (!this.shouldLog(level)) return

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(this.config.includeContext && { context: this.context }),
      ...(metadata && { metadata: this.maskSensitiveFields(metadata) }),
    }

    // Buffern oder direkt ausgeben
    if (this.config.structured && typeof process !== "undefined" && process.env.NODE_ENV === "production") {
      this.buffer(entry)
    } else {
      this.output(entry)
    }
  }

  /**
   * Sollte dieses Level geloggt werden?
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ["debug", "info", "warn", "error", "fatal"]
    const configLevelIndex = levels.indexOf(this.config.logLevel)
    const currentLevelIndex = levels.indexOf(level)
    return currentLevelIndex >= configLevelIndex
  }

  /**
   * Buffere Log-Entry
   */
  private buffer(entry: LogEntry): void {
    this.logBuffer.push(entry)

    if (this.logBuffer.length >= this.bufferSize) {
      this.flush().catch(console.error)
    }
  }

  /**
   * Gebe Log aus (JSON format)
   */
  private output(entry: LogEntry): void {
    const output = JSON.stringify(entry)

    switch (entry.level) {
      case "debug":
        console.debug(output)
        break
      case "info":
        console.log(output)
        break
      case "warn":
        console.warn(output)
        break
      case "error":
      case "fatal":
        console.error(output)
        break
    }
  }

  /**
   * Flushe gepufferte Logs
   */
  async flush(): Promise<void> {
    if (this.logBuffer.length === 0) return

    // Sende an Vercel Analytics oder Logging-Service
    const entriesToFlush = this.logBuffer.splice(0, this.logBuffer.length)

    for (const entry of entriesToFlush) {
      this.output(entry)
    }

    // Optional: Sende zu externem Service
    // await this.sendToLoggingService(entriesToFlush)
  }

  /**
   * Maskiere sensible Daten (Passwörter, API-Keys, etc.)
   */
  private maskSensitiveFields(obj: Record<string, any>): Record<string, any> {
    if (!this.config.maskSensitiveData) return obj

    const sensitivePatterns = [
      "password",
      "token",
      "key",
      "secret",
      "apikey",
      "auth",
      "credit",
      "cvv",
      "ssn",
    ]

    const masked: Record<string, any> = { ...obj }

    for (const [key, value] of Object.entries(masked)) {
      const lowerKey = key.toLowerCase()
      if (
        sensitivePatterns.some((pattern) => lowerKey.includes(pattern)) &&
        typeof value === "string"
      ) {
        masked[key] = "***MASKED***"
      }
    }

    return masked
  }

  /**
   * Performance-Messung mit automatischem Logging
   */
  measureAsync<T>(
    name: string,
    fn: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    return (async () => {
      const startTime = Date.now()
      try {
        const result = await fn()
        const duration = Date.now() - startTime

        this.info(`Performance: ${name}`, {
          duration,
          ...metadata,
        })

        return result
      } catch (error) {
        const duration = Date.now() - startTime
        this.error(`Performance: ${name} failed`, error, {
          duration,
          ...metadata,
        })
        throw error
      }
    })()
  }

  /**
   * Synchrone Performance-Messung
   */
  measureSync<T>(
    name: string,
    fn: () => T,
    metadata?: Record<string, any>
  ): T {
    const startTime = Date.now()
    try {
      const result = fn()
      const duration = Date.now() - startTime

      this.info(`Performance: ${name}`, {
        duration,
        ...metadata,
      })

      return result
    } catch (error) {
      const duration = Date.now() - startTime
      this.error(`Performance: ${name} failed`, error, {
        duration,
        ...metadata,
      })
      throw error
    }
  }
}

/**
 * Globale Logger-Instanz
 */
export const globalLogger = new StructuredLogger({
  logLevel: process.env.LOG_LEVEL as LogLevel || "info",
  structured: true,
  maskSensitiveData: true,
})

/**
 * Logger Factory für Services
 */
export function createLogger(serviceName: string): StructuredLogger {
  const logger = new StructuredLogger({
    logLevel: process.env.LOG_LEVEL as LogLevel || "info",
  })

  logger.setContext({
    service: serviceName,
    environment: process.env.NODE_ENV || "development",
  })

  return logger
}
