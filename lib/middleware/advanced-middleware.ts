import { NextRequest, NextResponse } from 'next/server'
import { StructuredLogger } from '@/lib/logging/structured-logger'
import { jwtVerify } from 'jose'

const logger = new StructuredLogger('AdvancedMiddleware')

/**
 * Enhanced Middleware Utilities
 * Token validation, CSRF protection, session management
 */

interface TokenPayload {
  sub: string // user ID
  email: string
  iat: number
  exp: number
}

/**
 * Validate JWT token signature and expiry
 */
export async function validateToken(token: string, secret: string): Promise<TokenPayload | null> {
  try {
    const secretKey = new TextEncoder().encode(secret)
    const verified = await jwtVerify(token, secretKey)

    return verified.payload as unknown as TokenPayload
  } catch (error) {
    logger.warn('Token validation failed', {
      error: error instanceof Error ? error.message : String(error),
    })
    return null
  }
}

/**
 * Check if token is expired or about to expire
 * Returns true if token should be refreshed (95% of TTL reached)
 */
export function shouldRefreshToken(payload: TokenPayload): boolean {
  const now = Math.floor(Date.now() / 1000)
  const ttl = payload.exp - payload.iat
  const expiresAt = payload.iat + ttl
  const refreshThreshold = payload.iat + Math.floor(ttl * 0.95) // 95% TTL

  return now >= refreshThreshold
}

/**
 * Extract token from request
 */
export function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  // Try to get from cookies as fallback
  const cookieToken = request.cookies.get('auth-token')?.value

  return cookieToken || null
}

/**
 * Generate CSRF token
 */
export function generateCSRFToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Verify CSRF token
 */
export function verifyCSRFToken(token: string, sessionToken: string): boolean {
  // In production, implement proper CSRF token validation
  // This is a simplified version that hashes the session token
  try {
    const hash = Buffer.from(sessionToken).toString('base64')
    // Check if provided token matches the hash
    return token === hash
  } catch {
    return false
  }
}

/**
 * Protected routes that require CSRF protection
 */
const csrfProtectedMethods = new Set(['POST', 'PUT', 'DELETE', 'PATCH'])

/**
 * CSRF Middleware
 */
export function csrfMiddleware(request: NextRequest): NextResponse | null {
  // Only check state-changing operations
  if (!csrfProtectedMethods.has(request.method)) {
    return null
  }

  // Skip CSRF check for public endpoints
  const publicPaths = ['/api/auth/', '/api/health/']
  const isPublicPath = publicPaths.some((path) => request.nextUrl.pathname.startsWith(path))
  if (isPublicPath) {
    return null
  }

  // Extract CSRF token from request
  const csrfToken = request.headers.get('x-csrf-token') || request.headers.get('x-xsrf-token')

  // Extract session token
  const sessionToken = request.cookies.get('session-token')?.value

  // Validate CSRF token
  if (!csrfToken || !sessionToken || !verifyCSRFToken(csrfToken, sessionToken)) {
    logger.warn('CSRF token validation failed', {
      endpoint: request.nextUrl.pathname,
      method: request.method,
      hasCSRFToken: !!csrfToken,
      hasSessionToken: !!sessionToken,
    })

    return NextResponse.json(
      {
        error: 'CSRF token invalid',
        code: 'CSRF_VALIDATION_FAILED',
      },
      { status: 403 }
    )
  }

  return null
}

/**
 * Token Validation Middleware
 */
export async function tokenValidationMiddleware(
  request: NextRequest,
  secret: string
): Promise<{ valid: boolean; payload?: TokenPayload; shouldRefresh?: boolean; response?: NextResponse }> {
  const token = extractToken(request)

  if (!token) {
    return {
      valid: false,
      response: NextResponse.json(
        {
          error: 'No authentication token provided',
          code: 'NO_TOKEN',
        },
        { status: 401 }
      ),
    }
  }

  const payload = await validateToken(token, secret)

  if (!payload) {
    return {
      valid: false,
      response: NextResponse.json(
        {
          error: 'Invalid or expired token',
          code: 'INVALID_TOKEN',
        },
        { status: 401 }
      ),
    }
  }

  const shouldRefresh = shouldRefreshToken(payload)

  if (shouldRefresh) {
    logger.info('Token refresh recommended', {
      userId: payload.sub,
      refreshThreshold: '95%',
    })
  }

  return {
    valid: true,
    payload,
    shouldRefresh,
  }
}

/**
 * Rate Limit Middleware
 */
export function rateLimitMiddleware(
  request: NextRequest,
  key: string,
  limit: number,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetAt: number } | null {
  // This would integrate with the RateLimiter class
  // For now, return null (not implemented in middleware level)
  return null
}

/**
 * Security Headers Middleware
 */
export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff')

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')

  // Enable XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block')

  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'"
  )

  // HSTS
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')

  // Referrer Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // Permissions Policy (formerly Feature Policy)
  response.headers.set(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()'
  )

  return response
}

/**
 * CORS Middleware
 */
export function corsMiddleware(
  request: NextRequest,
  allowedOrigins: string[] = []
): NextResponse | null {
  const origin = request.headers.get('origin')

  if (!origin) {
    return null
  }

  // Check if origin is allowed
  const isAllowed = allowedOrigins.includes(origin) || allowedOrigins.includes('*')

  if (!isAllowed) {
    logger.warn('CORS request from disallowed origin', { origin })
    return null
  }

  const response = NextResponse.next()
  response.headers.set('Access-Control-Allow-Origin', isAllowed ? origin : '')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  response.headers.set('Access-Control-Max-Age', '86400')

  return response
}

/**
 * Request Logging Middleware
 */
export function logRequest(request: NextRequest): void {
  logger.info('Incoming request', {
    method: request.method,
    path: request.nextUrl.pathname,
    userAgent: request.headers.get('user-agent'),
    ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
    timestamp: new Date().toISOString(),
  })
}
