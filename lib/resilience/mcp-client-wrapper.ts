/**
 * MCP Supabase Client mit Circuit Breaker & Retry Logic
 * Wrapper um Supabase-Client für Resilience
 */

import { createClient as createSupabaseClient } from "@/lib/supabase/client"
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server"
import { CircuitBreaker, CircuitBreakerRegistry } from "./circuit-breaker"
import { RetryPolicy, RetryPolicies } from "./retry-policy"
import { HealthCheckMonitor } from "./health-monitor"

export class ResilientSupabaseClient {
  private client: any
  private circuitBreaker: CircuitBreaker
  private retryPolicy: RetryPolicy
  private isServer: boolean

  constructor(isServer: boolean = false) {
    this.isServer = isServer

    // Initialisiere Client
    this.client = isServer ? createSupabaseServerClient() : createSupabaseClient()

    // Circuit Breaker
    this.circuitBreaker = CircuitBreakerRegistry.register("supabase", {
      name: "supabase",
      failureThreshold: 5,
      resetTimeoutMs: 30000,
      timeout: 15000,
    })

    // Retry Policy für DB-Fehler
    this.retryPolicy = RetryPolicies.api()
  }

  /**
   * Generischer Query mit Resilience
   */
  async query<T>(
    fn: (client: any) => Promise<any>,
    options?: {
      retryable?: boolean
      timeout?: number
    }
  ): Promise<T> {
    const execute = async () => {
      if (options?.timeout) {
        return Promise.race([
          fn(this.client),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Supabase timeout")), options.timeout)
          ),
        ])
      }
      return fn(this.client)
    }

    if (options?.retryable !== false) {
      return this.circuitBreaker.execute(() =>
        this.retryPolicy.execute(execute).then((result) => {
          if (!result.success) throw result.error
          return result.data
        })
      )
    } else {
      return this.circuitBreaker.execute(execute)
    }
  }

  /**
   * Authentifizierung mit Resilience
   */
  async getUser() {
    return this.query(
      (client) => client.auth.getUser(),
      { retryable: true }
    )
  }

  /**
   * Auth Session
   */
  async getSession() {
    return this.query(
      (client) => client.auth.getSession(),
      { retryable: true }
    )
  }

  /**
   * Daten abrufen (mit Resilience)
   */
  async select<T = any>(
    table: string,
    options?: { filters?: Record<string, any>; limit?: number }
  ): Promise<T[]> {
    return this.query(
      async (client) => {
        let query = client.from(table).select("*")

        if (options?.filters) {
          for (const [key, value] of Object.entries(options.filters)) {
            query = query.eq(key, value)
          }
        }

        if (options?.limit) {
          query = query.limit(options.limit)
        }

        const { data, error } = await query
        if (error) throw error
        return data
      },
      { retryable: true }
    )
  }

  /**
   * Daten einfügen
   */
  async insert<T = any>(table: string, data: any): Promise<T> {
    return this.query(
      async (client) => {
        const { data: result, error } = await client.from(table).insert(data).select()
        if (error) throw error
        return result?.[0] ?? data
      },
      { retryable: true }
    )
  }

  /**
   * Daten aktualisieren
   */
  async update<T = any>(table: string, id: string, data: any): Promise<T> {
    return this.query(
      async (client) => {
        const { data: result, error } = await client
          .from(table)
          .update(data)
          .eq("id", id)
          .select()
        if (error) throw error
        return result?.[0] ?? data
      },
      { retryable: true }
    )
  }

  /**
   * Health Status
   */
  async healthCheck(): Promise<boolean> {
    try {
      const { data } = await this.client.from("profiles").select("id").limit(1)
      return true
    } catch {
      return false
    }
  }

  /**
   * Circuit Breaker Status
   */
  getCircuitStatus() {
    return this.circuitBreaker.getStatus()
  }

  /**
   * Zugriff auf Raw Client (fallback)
   */
  getRawClient() {
    return this.client
  }
}

/**
 * HTTP-basierte MCP Server Wrappers
 */
export class ResilientMCPClient {
  private baseUrl: string
  private apiKey: string
  private circuitBreaker: CircuitBreaker
  private retryPolicy: RetryPolicy
  private name: string

  constructor(name: string, baseUrl: string, apiKey: string) {
    this.name = name
    this.baseUrl = baseUrl
    this.apiKey = apiKey

    this.circuitBreaker = CircuitBreakerRegistry.register(name, {
      name,
      failureThreshold: 5,
      resetTimeoutMs: 60000,
      timeout: 10000,
    })

    this.retryPolicy = RetryPolicies.api()
  }

  /**
   * Generischer HTTP-Request mit Resilience
   */
  async request<T = any>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    endpoint: string,
    data?: any
  ): Promise<T> {
    const execute = async () => {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: data ? JSON.stringify(data) : undefined,
        signal: AbortSignal.timeout(10000),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return response.json()
    }

    return this.circuitBreaker.execute(() =>
      this.retryPolicy.execute(execute).then((result) => {
        if (!result.success) throw result.error
        return result.data
      })
    )
  }

  /**
   * GET Request
   */
  async get<T = any>(endpoint: string): Promise<T> {
    return this.request("GET", endpoint)
  }

  /**
   * POST Request
   */
  async post<T = any>(endpoint: string, data: any): Promise<T> {
    return this.request("POST", endpoint, data)
  }

  /**
   * Health Check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.get("/health")
      return true
    } catch {
      return false
    }
  }

  /**
   * Circuit Status
   */
  getCircuitStatus() {
    return this.circuitBreaker.getStatus()
  }
}
