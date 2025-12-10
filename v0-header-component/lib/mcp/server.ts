/**
 * MYDISPATCH MCP SERVER
 * =====================
 * Model Context Protocol Server für zuverlässige Service-Verbindungen
 *
 * Verbindet: Supabase, Stripe, Resend, Hugging Face, Vercel
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

// =============================================================================
// TYPES
// =============================================================================

export interface MCPServerConfig {
  supabase: {
    url: string
    anonKey: string
    serviceRoleKey?: string
  }
  stripe?: {
    secretKey: string
    webhookSecret: string
  }
  resend?: {
    apiKey: string
  }
  huggingface?: {
    token: string
  }
  cloudflare?: {
    aiGatewayKey: string
  }
}

export interface MCPConnection {
  name: string
  status: 'connected' | 'disconnected' | 'error'
  lastCheck: Date
  latency?: number
  error?: string
}

export interface MCPHealthStatus {
  overall: 'healthy' | 'degraded' | 'unhealthy'
  connections: MCPConnection[]
  timestamp: Date
}

// =============================================================================
// MCP SERVER CLASS
// =============================================================================

export class MCPServer {
  private config: MCPServerConfig
  private supabase: SupabaseClient | null = null
  private connections: Map<string, MCPConnection> = new Map()
  private healthCheckInterval: NodeJS.Timeout | null = null

  constructor(config: MCPServerConfig) {
    this.config = config
    this.initializeConnections()
  }

  // ---------------------------------------------------------------------------
  // INITIALIZATION
  // ---------------------------------------------------------------------------

  private async initializeConnections(): Promise<void> {
    // Supabase (Required)
    try {
      this.supabase = createClient(this.config.supabase.url, this.config.supabase.anonKey)
      this.connections.set('supabase', {
        name: 'Supabase',
        status: 'connected',
        lastCheck: new Date(),
      })
    } catch (error) {
      this.connections.set('supabase', {
        name: 'Supabase',
        status: 'error',
        lastCheck: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }

    // Stripe (Optional)
    if (this.config.stripe?.secretKey) {
      this.connections.set('stripe', {
        name: 'Stripe',
        status: 'connected',
        lastCheck: new Date(),
      })
    }

    // Resend (Optional)
    if (this.config.resend?.apiKey) {
      this.connections.set('resend', {
        name: 'Resend',
        status: 'connected',
        lastCheck: new Date(),
      })
    }

    // Hugging Face (Optional)
    if (this.config.huggingface?.token) {
      this.connections.set('huggingface', {
        name: 'Hugging Face',
        status: 'connected',
        lastCheck: new Date(),
      })
    }

    // Cloudflare AI Gateway (Optional)
    if (this.config.cloudflare?.aiGatewayKey) {
      this.connections.set('cloudflare', {
        name: 'Cloudflare AI',
        status: 'connected',
        lastCheck: new Date(),
      })
    }
  }

  // ---------------------------------------------------------------------------
  // HEALTH CHECKS
  // ---------------------------------------------------------------------------

  public startHealthChecks(intervalMs: number = 60000): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }

    this.healthCheckInterval = setInterval(() => {
      this.performHealthCheck()
    }, intervalMs)

    // Initial check
    this.performHealthCheck()
  }

  public stopHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
      this.healthCheckInterval = null
    }
  }

  private async performHealthCheck(): Promise<void> {
    // Check Supabase
    await this.checkSupabaseHealth()

    // Check Stripe
    if (this.config.stripe) {
      await this.checkStripeHealth()
    }

    // Check external APIs
    await this.checkExternalAPIs()
  }

  private async checkSupabaseHealth(): Promise<void> {
    if (!this.supabase) return

    const start = Date.now()
    try {
      const { error } = await this.supabase.from('profiles').select('id').limit(1)

      const latency = Date.now() - start

      this.connections.set('supabase', {
        name: 'Supabase',
        status: error ? 'error' : 'connected',
        lastCheck: new Date(),
        latency,
        error: error?.message,
      })
    } catch (error) {
      this.connections.set('supabase', {
        name: 'Supabase',
        status: 'error',
        lastCheck: new Date(),
        error: error instanceof Error ? error.message : 'Health check failed',
      })
    }
  }

  private async checkStripeHealth(): Promise<void> {
    // Stripe health is checked via webhook success
    const connection = this.connections.get('stripe')
    if (connection) {
      connection.lastCheck = new Date()
    }
  }

  private async checkExternalAPIs(): Promise<void> {
    // Hugging Face
    if (this.config.huggingface?.token) {
      try {
        const response = await fetch('https://huggingface.co/api/whoami-v2', {
          headers: {
            Authorization: `Bearer ${this.config.huggingface.token}`,
          },
        })

        this.connections.set('huggingface', {
          name: 'Hugging Face',
          status: response.ok ? 'connected' : 'error',
          lastCheck: new Date(),
        })
      } catch {
        this.connections.set('huggingface', {
          name: 'Hugging Face',
          status: 'disconnected',
          lastCheck: new Date(),
        })
      }
    }
  }

  public getHealthStatus(): MCPHealthStatus {
    const connections = Array.from(this.connections.values())
    const errorCount = connections.filter((c) => c.status === 'error').length
    const disconnectedCount = connections.filter((c) => c.status === 'disconnected').length

    let overall: 'healthy' | 'degraded' | 'unhealthy' = 'healthy'
    if (errorCount > 0 || disconnectedCount > connections.length / 2) {
      overall = 'unhealthy'
    } else if (disconnectedCount > 0) {
      overall = 'degraded'
    }

    return {
      overall,
      connections,
      timestamp: new Date(),
    }
  }

  // ---------------------------------------------------------------------------
  // SERVICE ACCESSORS
  // ---------------------------------------------------------------------------

  public getSupabase(): SupabaseClient {
    if (!this.supabase) {
      throw new Error('Supabase not initialized')
    }
    return this.supabase
  }

  public getConnection(name: string): MCPConnection | undefined {
    return this.connections.get(name)
  }

  public isConnected(name: string): boolean {
    const conn = this.connections.get(name)
    return conn?.status === 'connected'
  }

  // ---------------------------------------------------------------------------
  // EVENT HANDLERS
  // ---------------------------------------------------------------------------

  public async handleStripeWebhook(_event: unknown): Promise<void> {
    // Update Stripe connection status
    this.connections.set('stripe', {
      name: 'Stripe',
      status: 'connected',
      lastCheck: new Date(),
    })

    // Process webhook event
    // This would be handled by the actual webhook route
  }

  public async handleAuthEvent(eventType: string, userId: string): Promise<void> {
    if (!this.supabase) return

    // Log auth events
    await this.supabase.from('activity_log').insert({
      user_id: userId,
      action: eventType,
      details: { source: 'mcp-server' },
      created_at: new Date().toISOString(),
    })
  }

  // ---------------------------------------------------------------------------
  // CLEANUP
  // ---------------------------------------------------------------------------

  public async shutdown(): Promise<void> {
    this.stopHealthChecks()

    // Close connections gracefully
    for (const [_name, connection] of this.connections) {
      connection.status = 'disconnected'
      connection.lastCheck = new Date()
    }
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

let mcpServerInstance: MCPServer | null = null

export function getMCPServer(): MCPServer {
  if (!mcpServerInstance) {
    mcpServerInstance = new MCPServer({
      supabase: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      },
      stripe: process.env.STRIPE_SECRET_KEY
        ? {
            secretKey: process.env.STRIPE_SECRET_KEY,
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
          }
        : undefined,
      resend: process.env.RESEND_API_KEY
        ? {
            apiKey: process.env.RESEND_API_KEY,
          }
        : undefined,
      huggingface: process.env.HUGGINGFACE_READ_TOKEN
        ? {
            token: process.env.HUGGINGFACE_READ_TOKEN,
          }
        : undefined,
      cloudflare: process.env.CLOUDFLARE_AI_GATEWAY_KEY
        ? {
            aiGatewayKey: process.env.CLOUDFLARE_AI_GATEWAY_KEY,
          }
        : undefined,
    })
  }
  return mcpServerInstance
}

export function initializeMCPServer(): MCPServer {
  const server = getMCPServer()
  server.startHealthChecks(60000) // Every minute
  return server
}
