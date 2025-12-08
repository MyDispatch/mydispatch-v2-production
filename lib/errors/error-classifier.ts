/**
 * Error Classification System
 * Classifies errors into standard types for consistent handling
 */

export enum ErrorType {
  // Client Errors (4xx)
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  RATE_LIMITED = 'RATE_LIMITED',
  VALIDATION_ERROR = 'VALIDATION_ERROR',

  // Server Errors (5xx)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',

  // Application Errors
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  PAYMENT_ERROR = 'PAYMENT_ERROR',
  BUSINESS_LOGIC_ERROR = 'BUSINESS_LOGIC_ERROR',
  DATA_INTEGRITY_ERROR = 'DATA_INTEGRITY_ERROR',

  // Network Errors
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  CONNECTION_ERROR = 'CONNECTION_ERROR',

  // Unknown
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface ErrorContext {
  userId?: string
  companyId?: string
  requestId?: string
  endpoint?: string
  method?: string
  timestamp: number
  userAgent?: string
  ipAddress?: string
  [key: string]: any
}

export interface ClassifiedError {
  type: ErrorType
  message: string
  statusCode: number
  userMessage: string
  context: ErrorContext
  retryable: boolean
  recoveryStrategy?: string
  originalError?: Error
}

const errorPatterns: Array<{
  pattern: RegExp | ((error: any) => boolean)
  type: ErrorType
  statusCode: number
}> = [
  // Authentication & Authorization
  { pattern: /unauthorized|unauthenticated/i, type: ErrorType.UNAUTHORIZED, statusCode: 401 },
  { pattern: /forbidden|permission denied/i, type: ErrorType.FORBIDDEN, statusCode: 403 },
  { pattern: /invalid.*token|expired.*token|jwt/i, type: ErrorType.UNAUTHORIZED, statusCode: 401 },

  // Validation
  { pattern: /validation.*error|invalid.*input|required field/i, type: ErrorType.VALIDATION_ERROR, statusCode: 400 },
  { pattern: /schema validation/i, type: ErrorType.VALIDATION_ERROR, statusCode: 400 },

  // Rate Limiting
  { pattern: /rate limit|too many requests|429/i, type: ErrorType.RATE_LIMITED, statusCode: 429 },
  { pattern: /quota exceeded/i, type: ErrorType.RATE_LIMITED, statusCode: 429 },

  // Database
  { pattern: /database|postgres|sql error|query timeout/i, type: ErrorType.DATABASE_ERROR, statusCode: 500 },
  { pattern: /unique constraint/i, type: ErrorType.CONFLICT, statusCode: 409 },
  { pattern: /foreign key constraint/i, type: ErrorType.DATA_INTEGRITY_ERROR, statusCode: 422 },

  // Not Found
  { pattern: /not found|404|no rows returned/i, type: ErrorType.NOT_FOUND, statusCode: 404 },

  // Timeout
  { pattern: /timeout|timed out|exceeded/i, type: ErrorType.TIMEOUT_ERROR, statusCode: 504 },

  // Network
  { pattern: /econnrefused|enotfound|network error|offline/i, type: ErrorType.CONNECTION_ERROR, statusCode: 503 },

  // Payment
  { pattern: /payment|stripe|card|billing/i, type: ErrorType.PAYMENT_ERROR, statusCode: 402 },

  // Service Unavailable
  { pattern: /service unavailable|503|temporarily unavailable/i, type: ErrorType.SERVICE_UNAVAILABLE, statusCode: 503 },
]

const userFriendlyMessages: Record<ErrorType, string> = {
  [ErrorType.BAD_REQUEST]: 'Die Anfrage ist ungültig. Bitte überprüfen Sie Ihre Eingabe.',
  [ErrorType.UNAUTHORIZED]: 'Sie sind nicht angemeldet. Bitte melden Sie sich an.',
  [ErrorType.FORBIDDEN]: 'Sie haben keine Berechtigung für diese Aktion.',
  [ErrorType.NOT_FOUND]: 'Die angeforderte Ressource wurde nicht gefunden.',
  [ErrorType.CONFLICT]: 'Dieser Eintrag existiert bereits.',
  [ErrorType.RATE_LIMITED]: 'Sie haben zu viele Anfragen gesendet. Bitte versuchen Sie es später.',
  [ErrorType.VALIDATION_ERROR]: 'Die eingegebenen Daten sind ungültig.',
  [ErrorType.INTERNAL_SERVER_ERROR]: 'Ein interner Fehler ist aufgetreten. Bitte versuchen Sie es später.',
  [ErrorType.SERVICE_UNAVAILABLE]: 'Der Service ist derzeit nicht verfügbar. Bitte versuchen Sie es später.',
  [ErrorType.DATABASE_ERROR]: 'Ein Datenbankfehler ist aufgetreten. Bitte versuchen Sie es später.',
  [ErrorType.EXTERNAL_SERVICE_ERROR]: 'Ein externer Service ist derzeit nicht verfügbar.',
  [ErrorType.AUTHENTICATION_ERROR]: 'Authentifizierung fehlgeschlagen. Bitte versuchen Sie es erneut.',
  [ErrorType.PAYMENT_ERROR]: 'Der Zahlungsvorgang ist fehlgeschlagen. Bitte überprüfen Sie Ihre Zahlungsinformationen.',
  [ErrorType.BUSINESS_LOGIC_ERROR]: 'Die Aktion konnte nicht ausgeführt werden. Bitte überprüfen Sie die Bedingungen.',
  [ErrorType.DATA_INTEGRITY_ERROR]: 'Ein Datenintegritätsfehler ist aufgetreten.',
  [ErrorType.TIMEOUT_ERROR]: 'Die Anfrage hat zu lange gedauert. Bitte versuchen Sie es später.',
  [ErrorType.NETWORK_ERROR]: 'Ein Netzwerkfehler ist aufgetreten. Bitte überprüfen Sie Ihre Verbindung.',
  [ErrorType.CONNECTION_ERROR]: 'Verbindung zum Server fehlgeschlagen. Bitte überprüfen Sie Ihre Verbindung.',
  [ErrorType.UNKNOWN_ERROR]: 'Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es später.',
}

const recoveryStrategies: Record<ErrorType, string> = {
  [ErrorType.BAD_REQUEST]: 'fix-input',
  [ErrorType.UNAUTHORIZED]: 'login-again',
  [ErrorType.FORBIDDEN]: 'contact-support',
  [ErrorType.NOT_FOUND]: 'contact-support',
  [ErrorType.CONFLICT]: 'choose-different-value',
  [ErrorType.RATE_LIMITED]: 'exponential-backoff',
  [ErrorType.VALIDATION_ERROR]: 'fix-validation',
  [ErrorType.INTERNAL_SERVER_ERROR]: 'exponential-backoff',
  [ErrorType.SERVICE_UNAVAILABLE]: 'exponential-backoff',
  [ErrorType.DATABASE_ERROR]: 'exponential-backoff',
  [ErrorType.EXTERNAL_SERVICE_ERROR]: 'exponential-backoff',
  [ErrorType.AUTHENTICATION_ERROR]: 'login-again',
  [ErrorType.PAYMENT_ERROR]: 'contact-support',
  [ErrorType.BUSINESS_LOGIC_ERROR]: 'review-conditions',
  [ErrorType.DATA_INTEGRITY_ERROR]: 'contact-support',
  [ErrorType.TIMEOUT_ERROR]: 'exponential-backoff',
  [ErrorType.NETWORK_ERROR]: 'exponential-backoff',
  [ErrorType.CONNECTION_ERROR]: 'exponential-backoff',
  [ErrorType.UNKNOWN_ERROR]: 'contact-support',
}

const retryableErrors = new Set([
  ErrorType.TIMEOUT_ERROR,
  ErrorType.SERVICE_UNAVAILABLE,
  ErrorType.DATABASE_ERROR,
  ErrorType.NETWORK_ERROR,
  ErrorType.CONNECTION_ERROR,
  ErrorType.RATE_LIMITED,
  ErrorType.EXTERNAL_SERVICE_ERROR,
])

/**
 * Classify an error into a standard ErrorType
 */
export function classifyError(error: any, context: Partial<ErrorContext> = {}): ClassifiedError {
  const errorString = error instanceof Error ? error.message : String(error)
  const errorCode = (error as any)?.code || (error as any)?.status

  // Check against known patterns
  let type = ErrorType.UNKNOWN_ERROR
  let statusCode = 500

  for (const { pattern, type: errorType, statusCode: code } of errorPatterns) {
    const matches =
      typeof pattern === 'function'
        ? pattern(error)
        : pattern.test(errorString) || (errorCode && pattern.test(String(errorCode)))

    if (matches) {
      type = errorType
      statusCode = code
      break
    }
  }

  // Use explicit status code if available
  if (typeof errorCode === 'number') {
    statusCode = errorCode
  }

  return {
    type,
    message: errorString,
    statusCode,
    userMessage: userFriendlyMessages[type],
    context: {
      timestamp: Date.now(),
      ...context,
    },
    retryable: retryableErrors.has(type),
    recoveryStrategy: recoveryStrategies[type],
    originalError: error instanceof Error ? error : undefined,
  }
}

/**
 * Check if an error type is retryable
 */
export function isRetryable(type: ErrorType): boolean {
  return retryableErrors.has(type)
}

/**
 * Get HTTP status code for an error type
 */
export function getStatusCode(type: ErrorType): number {
  const pattern = errorPatterns.find((p) => p.type === type)
  return pattern?.statusCode ?? 500
}

/**
 * Get user-friendly message for an error type
 */
export function getUserMessage(type: ErrorType): string {
  return userFriendlyMessages[type] ?? userFriendlyMessages[ErrorType.UNKNOWN_ERROR]
}

/**
 * Get recovery strategy for an error type
 */
export function getRecoveryStrategy(type: ErrorType): string {
  return recoveryStrategies[type] ?? 'contact-support'
}
