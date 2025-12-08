import { StructuredLogger } from '@/lib/logging/structured-logger'
import type { ErrorContext } from './error-classifier'

/**
 * Error Context Manager
 * Captures and manages error context throughout a request lifecycle
 */

interface ErrorContextData {
  requestId: string
  userId?: string
  companyId?: string
  endpoint?: string
  method?: string
  userAgent?: string
  ipAddress?: string
  startTime: number
  customData: Record<string, any>
}

class ErrorContextManager {
  private readonly logger: StructuredLogger
  private contexts = new Map<string, ErrorContextData>()
  private asyncContextMap = new WeakMap<any, ErrorContextData>()

  constructor() {
    this.logger = new StructuredLogger('ErrorContextManager')
  }

  /**
   * Start a new error context
   */
  startContext(requestId: string, initialData: Partial<ErrorContextData> = {}): ErrorContextData {
    const context: ErrorContextData = {
      requestId,
      startTime: Date.now(),
      customData: {},
      ...initialData,
    }

    this.contexts.set(requestId, context)
    return context
  }

  /**
   * Get current context
   */
  getContext(requestId: string): ErrorContextData | undefined {
    return this.contexts.get(requestId)
  }

  /**
   * Add data to context
   */
  addContextData(requestId: string, data: Record<string, any>): void {
    const context = this.contexts.get(requestId)
    if (context) {
      context.customData = { ...context.customData, ...data }
    }
  }

  /**
   * Set user info in context
   */
  setUserContext(requestId: string, userId: string, companyId?: string): void {
    const context = this.contexts.get(requestId)
    if (context) {
      context.userId = userId
      if (companyId) {
        context.companyId = companyId
      }
    }
  }

  /**
   * Set request info in context
   */
  setRequestContext(
    requestId: string,
    endpoint?: string,
    method?: string,
    userAgent?: string,
    ipAddress?: string
  ): void {
    const context = this.contexts.get(requestId)
    if (context) {
      if (endpoint) context.endpoint = endpoint
      if (method) context.method = method
      if (userAgent) context.userAgent = userAgent
      if (ipAddress) context.ipAddress = ipAddress
    }
  }

  /**
   * End context and cleanup
   */
  endContext(requestId: string): void {
    this.contexts.delete(requestId)
  }

  /**
   * Convert context to ErrorContext format
   */
  toErrorContext(requestId: string): ErrorContext {
    const context = this.contexts.get(requestId)
    if (!context) {
      return {
        requestId,
        timestamp: Date.now(),
      }
    }

    return {
      requestId: context.requestId,
      userId: context.userId,
      companyId: context.companyId,
      endpoint: context.endpoint,
      method: context.method,
      userAgent: context.userAgent,
      ipAddress: context.ipAddress,
      timestamp: Date.now(),
      duration: Date.now() - context.startTime,
      ...context.customData,
    }
  }

  /**
   * Get all active contexts (for debugging)
   */
  getAllContexts(): Record<string, ErrorContextData> {
    const result: Record<string, ErrorContextData> = {}
    this.contexts.forEach((context, requestId) => {
      result[requestId] = context
    })
    return result
  }

  /**
   * Clear all contexts (for cleanup)
   */
  clearAll(): void {
    this.contexts.clear()
  }

  /**
   * Auto-cleanup old contexts (older than 1 hour)
   */
  autoCleanup(): number {
    let removed = 0
    const maxAge = 60 * 60 * 1000 // 1 hour
    const now = Date.now()

    this.contexts.forEach((context, requestId) => {
      if (now - context.startTime > maxAge) {
        this.contexts.delete(requestId)
        removed++
      }
    })

    if (removed > 0) {
      this.logger.info('Auto-cleanup completed', { removed })
    }

    return removed
  }
}

// Global instance
let globalContextManager: ErrorContextManager | null = null

/**
 * Get or create global error context manager
 */
export function getErrorContextManager(): ErrorContextManager {
  if (!globalContextManager) {
    globalContextManager = new ErrorContextManager()

    // Auto-cleanup every hour
    setInterval(() => {
      globalContextManager?.autoCleanup()
    }, 60 * 60 * 1000)
  }

  return globalContextManager
}

/**
 * Generate unique request ID
 */
export function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
