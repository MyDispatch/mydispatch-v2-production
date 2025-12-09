/**
 * MCP Server Configuration Utilities
 * Zentrale Verwaltung aller MCP Server Verbindungen für MyDispatch
 *
 * @version 2.0.0
 * @lastUpdated 2025-12-09
 */

// Dynamischer Import für JSON Konfiguration
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mcpConfig = require('../../config/mcp-unified.json')

export interface MCPServer {
  name: string
  provider: string
  url?: string
  capabilities: string[]
  priority: number
  enabled?: boolean
}

export interface MCPConnection {
  from: string
  to: string
  trigger: string
  action: string
  description: string
}

export interface HealthCheckEndpoint {
  name: string
  url: string
  expectedStatus: number
  critical: boolean
}

/**
 * Zentrale MCP Server Konfiguration
 */
export class MCPManager {
  private static instance: MCPManager
  private config: typeof mcpConfig

  private constructor() {
    this.config = mcpConfig
  }

  public static getInstance(): MCPManager {
    if (!MCPManager.instance) {
      MCPManager.instance = new MCPManager()
    }
    return MCPManager.instance
  }

  /**
   * Gibt alle konfigurierten MCP Server zurück
   */
  public getServers(): Record<string, MCPServer> {
    return this.config.mcpServers as unknown as Record<string, MCPServer>
  }

  /**
   * Gibt einen spezifischen Server zurück
   */
  public getServer(name: keyof typeof mcpConfig.mcpServers): MCPServer | undefined {
    return this.config.mcpServers[name] as unknown as MCPServer
  }

  /**
   * Prüft ob ein Server aktiviert ist
   */
  public isServerEnabled(name: string): boolean {
    const server = this.getServer(name as keyof typeof mcpConfig.mcpServers)
    return server?.enabled !== false
  }

  /**
   * Gibt die Supabase Projekt-ID zurück
   */
  public getSupabaseProjectRef(): string {
    return this.config.mcpServers.supabase.params.project_ref
  }

  /**
   * Gibt die Supabase URL zurück
   */
  public getSupabaseUrl(): string {
    return this.config.mcpServers.supabase.env.SUPABASE_URL
  }

  /**
   * Gibt alle Server-Verbindungen zurück
   */
  public getConnections(): Record<string, MCPConnection> {
    return this.config.connections as unknown as Record<string, MCPConnection>
  }

  /**
   * Gibt alle Health-Check Endpoints zurück
   */
  public getHealthCheckEndpoints(): HealthCheckEndpoint[] {
    return this.config.healthChecks.endpoints as HealthCheckEndpoint[]
  }

  /**
   * Gibt kritische Health-Check Endpoints zurück
   */
  public getCriticalHealthChecks(): HealthCheckEndpoint[] {
    return this.getHealthCheckEndpoints().filter((e) => e.critical)
  }

  /**
   * Prüft Multi-Tenant Konfiguration
   */
  public getMultiTenantConfig() {
    return this.config.security.multiTenant
  }

  /**
   * Gibt die Master Account Email zurück
   */
  public getMasterAccountEmail(): string {
    return this.config.security.multiTenant.masterAccount
  }

  /**
   * Gibt Stripe Produkt-Konfiguration zurück
   */
  public getStripeProducts() {
    return this.config.mcpServers.stripe.products
  }

  /**
   * Gibt Vercel Deployment-Konfiguration zurück
   */
  public getVercelConfig() {
    return this.config.mcpServers.vercel
  }

  /**
   * Prüft die Konfigurationsversion
   */
  public getVersion(): string {
    return this.config.version
  }

  /**
   * Generiert eine vollständige URL für den Supabase MCP Server
   */
  public getSupabaseMCPUrl(): string {
    const { url, params } = this.config.mcpServers.supabase
    const queryParams = new URLSearchParams({
      project_ref: params.project_ref,
      features: params.features,
    })
    return `${url}?${queryParams.toString()}`
  }

  /**
   * Führt Health-Checks für alle kritischen Endpoints aus
   */
  public async runHealthChecks(): Promise<
    { name: string; status: 'ok' | 'error'; message?: string }[]
  > {
    const endpoints = this.getCriticalHealthChecks()
    const results = await Promise.all(
      endpoints.map(async (endpoint) => {
        try {
          const response = await fetch(endpoint.url, {
            method: 'GET',
            headers: { Accept: 'application/json' },
          })

          if (response.status === endpoint.expectedStatus) {
            return { name: endpoint.name, status: 'ok' as const }
          }

          return {
            name: endpoint.name,
            status: 'error' as const,
            message: `Expected ${endpoint.expectedStatus}, got ${response.status}`,
          }
        } catch (error) {
          return {
            name: endpoint.name,
            status: 'error' as const,
            message: error instanceof Error ? error.message : 'Unknown error',
          }
        }
      })
    )

    return results
  }
}

// Singleton Export
export const mcpManager = MCPManager.getInstance()

// Convenience Exports
export const getSupabaseProjectRef = () => mcpManager.getSupabaseProjectRef()
export const getSupabaseUrl = () => mcpManager.getSupabaseUrl()
export const getMasterAccountEmail = () => mcpManager.getMasterAccountEmail()
export const getStripeProducts = () => mcpManager.getStripeProducts()
