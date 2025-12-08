import { StructuredLogger } from '@/lib/logging/structured-logger'

/**
 * Token Bucket Rate Limiter
 * Implements the token bucket algorithm for rate limiting
 */

interface BucketConfig {
  capacity: number // Max tokens
  refillRate: number // Tokens per second
  refillInterval: number // ms between refills
}

interface RateLimitMetrics {
  totalRequests: number
  blockedRequests: number
  allowedRequests: number
  lastRefill: number
  currentTokens: number
}

class TokenBucket {
  private capacity: number
  private tokens: number
  private refillRate: number // tokens per second
  private lastRefill: number
  private refillInterval: number

  constructor(config: BucketConfig) {
    this.capacity = config.capacity
    this.tokens = config.capacity
    this.refillRate = config.refillRate
    this.refillInterval = config.refillInterval
    this.lastRefill = Date.now()
  }

  /**
   * Refill tokens based on time elapsed
   */
  private refill(): void {
    const now = Date.now()
    const elapsed = now - this.lastRefill
    const refillIntervals = elapsed / this.refillInterval
    const tokensToAdd = refillIntervals * (this.refillRate / (1000 / this.refillInterval))

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd)
    this.lastRefill = now
  }

  /**
   * Try to consume tokens
   */
  tryConsume(tokens: number = 1): boolean {
    this.refill()

    if (this.tokens >= tokens) {
      this.tokens -= tokens
      return true
    }

    return false
  }

  /**
   * Get current token count
   */
  getTokens(): number {
    this.refill()
    return this.tokens
  }

  /**
   * Reset bucket
   */
  reset(): void {
    this.tokens = this.capacity
    this.lastRefill = Date.now()
  }
}

/**
 * Rate Limiter with per-key tracking
 */
export class RateLimiter {
  private readonly logger: StructuredLogger
  private buckets = new Map<string, TokenBucket>()
  private config: BucketConfig
  private metrics = new Map<string, RateLimitMetrics>()
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor(config: Partial<BucketConfig> = {}) {
    this.logger = new StructuredLogger('RateLimiter')
    this.config = {
      capacity: config.capacity ?? 100,
      refillRate: config.refillRate ?? 10, // 10 requests per second
      refillInterval: config.refillInterval ?? 100, // Check every 100ms
    }

    this.logger.info('Rate limiter initialized', { config: this.config })

    // Cleanup old buckets every 5 minutes
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000)
  }

  /**
   * Check if request is allowed for a key
   */
  isAllowed(key: string, tokens: number = 1, options: { soft?: boolean } = {}): boolean {
    const bucket = this.getBucket(key)
    const allowed = bucket.tryConsume(tokens)

    // Update metrics
    this.updateMetrics(key, allowed)

    if (!allowed && !options.soft) {
      this.logger.warn('Rate limit exceeded', {
        key,
        requested: tokens,
        available: bucket.getTokens(),
      })
    }

    return allowed
  }

  /**
   * Get or create bucket for key
   */
  private getBucket(key: string): TokenBucket {
    let bucket = this.buckets.get(key)

    if (!bucket) {
      bucket = new TokenBucket(this.config)
      this.buckets.set(key, bucket)
    }

    return bucket
  }

  /**
   * Update metrics for key
   */
  private updateMetrics(key: string, allowed: boolean): void {
    let metrics = this.metrics.get(key)

    if (!metrics) {
      metrics = {
        totalRequests: 0,
        blockedRequests: 0,
        allowedRequests: 0,
        lastRefill: Date.now(),
        currentTokens: this.config.capacity,
      }
      this.metrics.set(key, metrics)
    }

    metrics.totalRequests++
    if (allowed) {
      metrics.allowedRequests++
    } else {
      metrics.blockedRequests++
    }

    const bucket = this.buckets.get(key)
    if (bucket) {
      metrics.currentTokens = bucket.getTokens()
      metrics.lastRefill = Date.now()
    }
  }

  /**
   * Get metrics for a key
   */
  getMetrics(key: string): RateLimitMetrics | undefined {
    return this.metrics.get(key)
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): Record<string, RateLimitMetrics> {
    const result: Record<string, RateLimitMetrics> = {}
    this.metrics.forEach((metrics, key) => {
      result[key] = metrics
    })
    return result
  }

  /**
   * Reset limit for a key
   */
  reset(key: string): void {
    const bucket = this.buckets.get(key)
    if (bucket) {
      bucket.reset()
      const metrics = this.metrics.get(key)
      if (metrics) {
        metrics.currentTokens = this.config.capacity
        metrics.blockedRequests = 0
        metrics.allowedRequests = 0
      }
    }
  }

  /**
   * Clean up old buckets (not used in 1 hour)
   */
  private cleanup(): void {
    const now = Date.now()
    const maxAge = 60 * 60 * 1000 // 1 hour
    let removed = 0

    this.buckets.forEach((_, key) => {
      const metrics = this.metrics.get(key)
      if (metrics && now - metrics.lastRefill > maxAge) {
        this.buckets.delete(key)
        this.metrics.delete(key)
        removed++
      }
    })

    if (removed > 0) {
      this.logger.debug('Cleanup completed', { removed })
    }
  }

  /**
   * Shutdown limiter
   */
  shutdown(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
  }
}

/**
 * Per-endpoint rate limit configuration
 */
export interface EndpointRateLimit {
  path: string
  rateLimit: number // requests per minute
  burst?: number // max tokens in bucket
  excludeAdmins?: boolean
}

/**
 * Global Rate Limiter Manager
 */
export class RateLimiterManager {
  private limiters = new Map<string, RateLimiter>()
  private endpointConfigs: EndpointRateLimit[] = []
  private readonly logger: StructuredLogger

  constructor(endpointConfigs: EndpointRateLimit[] = []) {
    this.logger = new StructuredLogger('RateLimiterManager')
    this.endpointConfigs = endpointConfigs

    // Create limiters for each endpoint
    endpointConfigs.forEach((config) => {
      const capacity = (config.burst || config.rateLimit * 2) * 1
      const refillRate = config.rateLimit / 60 // Convert per-minute to per-second

      this.limiters.set(
        config.path,
        new RateLimiter({
          capacity,
          refillRate,
        })
      )
    })

    this.logger.info('Rate limiter manager initialized', {
      endpoints: endpointConfigs.length,
    })
  }

  /**
   * Check if request is allowed for endpoint
   */
  isAllowed(
    endpoint: string,
    key: string,
    options: { isAdmin?: boolean } = {}
  ): { allowed: boolean; remaining?: number; resetAt?: number } {
    // Skip rate limiting for admins if configured
    const config = this.endpointConfigs.find((c) => c.path === endpoint)
    if (options.isAdmin && config?.excludeAdmins) {
      return { allowed: true }
    }

    const limiter = this.limiters.get(endpoint)
    if (!limiter) {
      // No rate limit configured for this endpoint
      return { allowed: true }
    }

    const allowed = limiter.isAllowed(key, 1, { soft: true })
    const metrics = limiter.getMetrics(key)

    return {
      allowed,
      remaining: metrics?.currentTokens ?? 0,
      resetAt: metrics?.lastRefill ?? Date.now(),
    }
  }

  /**
   * Add rate limit for endpoint
   */
  addEndpoint(config: EndpointRateLimit): void {
    const existing = this.endpointConfigs.find((c) => c.path === config.path)

    if (existing) {
      Object.assign(existing, config)
    } else {
      this.endpointConfigs.push(config)
    }

    const capacity = (config.burst || config.rateLimit * 2) * 1
    const refillRate = config.rateLimit / 60

    this.limiters.set(
      config.path,
      new RateLimiter({
        capacity,
        refillRate,
      })
    )
  }

  /**
   * Get metrics for endpoint
   */
  getMetrics(endpoint: string): Record<string, RateLimitMetrics> | undefined {
    const limiter = this.limiters.get(endpoint)
    return limiter?.getAllMetrics()
  }

  /**
   * Reset limit for key on endpoint
   */
  reset(endpoint: string, key: string): void {
    const limiter = this.limiters.get(endpoint)
    if (limiter) {
      limiter.reset(key)
    }
  }

  /**
   * Shutdown manager
   */
  shutdown(): void {
    this.limiters.forEach((limiter) => limiter.shutdown())
    this.limiters.clear()
  }
}

// Global instance
let globalManager: RateLimiterManager | null = null

/**
 * Get or create global rate limiter manager
 */
export function getRateLimiterManager(
  endpointConfigs?: EndpointRateLimit[]
): RateLimiterManager {
  if (!globalManager) {
    globalManager = new RateLimiterManager(endpointConfigs)
  }
  return globalManager
}
