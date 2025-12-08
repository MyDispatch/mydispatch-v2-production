import { NextRequest, NextResponse } from 'next/server'
import { classifyError, type ErrorType, type ClassifiedError } from './error-classifier'
import { getErrorContextManager } from './error-context'
import { StructuredLogger } from '@/lib/logging/structured-logger'

const logger = new StructuredLogger('ErrorHandler')

interface ErrorHandlerOptions {
  includeStackTrace?: boolean
  logSensitiveData?: boolean
  customErrorMap?: Record<string, { message: string; statusCode: number }>
}

/**
 * Centralized error handler for API routes
 * Standardizes error responses and logging
 */
export class APIErrorHandler {
  private readonly options: ErrorHandlerOptions

  constructor(options: ErrorHandlerOptions = {}) {
    this.options = {
      includeStackTrace: process.env.NODE_ENV !== 'production',
      logSensitiveData: process.env.NODE_ENV !== 'production',
      ...options,
    }
  }

  /**
   * Handle an error and return a standardized response
   */
  handle(error: any, context?: { requestId?: string; endpoint?: string }): NextResponse {
    const requestId = context?.requestId
    const contextManager = getErrorContextManager()

    // Classify the error
    const classified = classifyError(error, {
      requestId,
      endpoint: context?.endpoint,
    })

    // Log the error
    this.logError(classified)

    // Create response
    const response = this.createResponse(classified)

    // Cleanup context
    if (requestId) {
      contextManager.endContext(requestId)
    }

    return response
  }

  /**
   * Wrap an async handler with automatic error handling
   */
  wrapAsync(
    handler: (req: NextRequest) => Promise<NextResponse | any>,
    options: { endpoint?: string } = {}
  ) {
    return async (req: NextRequest) => {
      const contextManager = getErrorContextManager()
      const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

      // Setup context
      contextManager.startContext(requestId, {
        endpoint: options.endpoint || req.nextUrl.pathname,
        method: req.method,
        userAgent: req.headers.get('user-agent') || undefined,
        ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || undefined,
      })

      try {
        const result = await handler(req)

        // Add request ID to response headers
        if (result instanceof NextResponse) {
          result.headers.set('x-request-id', requestId)
        }

        contextManager.endContext(requestId)
        return result
      } catch (error) {
        return this.handle(error, { requestId, endpoint: options.endpoint })
      }
    }
  }

  /**
   * Create error response
   */
  private createResponse(classified: ClassifiedError): NextResponse {
    const response: any = {
      error: {
        type: classified.type,
        message: classified.userMessage,
        code: classified.type,
      },
    }

    // Add context info
    if (classified.context.requestId) {
      response.error.requestId = classified.context.requestId
    }

    // Add recovery strategy
    if (classified.recoveryStrategy) {
      response.error.recovery = classified.recoveryStrategy
    }

    // Include original message in dev
    if (process.env.NODE_ENV !== 'production' && classified.originalError) {
      response.error.details = {
        message: classified.message,
        statusCode: classified.statusCode,
      }
    }

    // Include stack trace in dev
    if (this.options.includeStackTrace && classified.originalError?.stack) {
      response.error.stack = classified.originalError.stack.split('\n')
    }

    return NextResponse.json(response, {
      status: classified.statusCode,
      headers: {
        'content-type': 'application/json',
        'x-error-type': classified.type,
      },
    })
  }

  /**
   * Log error with appropriate level
   */
  private logError(classified: ClassifiedError): void {
    const logData: any = {
      type: classified.type,
      statusCode: classified.statusCode,
      retryable: classified.retryable,
      message: classified.message,
    }

    // Add context
    if (classified.context.requestId) {
      logData.requestId = classified.context.requestId
    }
    if (classified.context.userId) {
      logData.userId = classified.context.userId
    }
    if (classified.context.companyId) {
      logData.companyId = classified.context.companyId
    }
    if (classified.context.endpoint) {
      logData.endpoint = classified.context.endpoint
    }

    // Log with appropriate level
    if (classified.statusCode >= 500) {
      logger.error('API error occurred', logData)
    } else if (classified.statusCode >= 400) {
      logger.warn('API client error', logData)
    } else {
      logger.info('API error handled', logData)
    }
  }
}

/**
 * Global error handler instance
 */
export const apiErrorHandler = new APIErrorHandler()

/**
 * Convenience helper for wrapping API handlers
 */
export function handleAsyncError(
  handler: (req: NextRequest) => Promise<NextResponse | any>,
  endpoint?: string
) {
  return apiErrorHandler.wrapAsync(handler, { endpoint })
}

/**
 * Convenience helper for handling errors in synchronous context
 */
export function handleError(error: any, endpoint?: string): NextResponse {
  return apiErrorHandler.handle(error, { endpoint })
}
