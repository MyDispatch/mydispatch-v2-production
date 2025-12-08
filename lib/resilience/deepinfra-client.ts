/**
 * DeepInfra Client mit Resilience Patterns
 * Fallback-Provider für HuggingFace
 */

import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"
import { RetryPolicies } from "@/lib/resilience/retry-policy"
import { globalLogger } from "@/lib/logging/structured-logger"

export interface DeepInfraConfig {
  apiKey: string
  baseUrl?: string
  defaultModel?: string
}

export interface DeepInfraGenerationRequest {
  model: string
  prompt: string
  maxTokens?: number
  temperature?: number
  topP?: number
  stream?: boolean
}

export interface DeepInfraGenerationResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    text?: string
    message?: { content: string }
    index: number
    finish_reason: string
  }>
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/**
 * Resilient DeepInfra Client
 */
export class ResilientDeepInfraClient {
  private apiKey: string
  private baseUrl: string
  private circuitBreaker: any
  private retryPolicy: any
  private logger = globalLogger
  private defaultModel: string

  constructor(config: DeepInfraConfig) {
    this.apiKey = config.apiKey
    this.baseUrl = config.baseUrl || "https://api.deepinfra.com/v1/openai"
    this.defaultModel = config.defaultModel || "meta-llama/Meta-Llama-3.1-70B-Instruct"

    // Circuit Breaker für DeepInfra
    this.circuitBreaker = CircuitBreakerRegistry.register("deepinfra-client", {
      name: "deepinfra-client",
      failureThreshold: 3,
      resetTimeoutMs: 120000,
      timeout: 30000,
    })

    // Retry Policy
    this.retryPolicy = RetryPolicies.api()

    this.logger.setContext({
      service: "deepinfra",
    })
  }

  /**
   * Generiere Text mit DeepInfra
   */
  async generateText(request: DeepInfraGenerationRequest): Promise<string> {
    const startTime = Date.now()

    try {
      const response = await this.circuitBreaker.execute(() =>
        this.retryPolicy.execute(() =>
          this.callAPI(request)
        ).then((result: any) => {
          if (!result.success) throw result.error
          return result.data
        })
      )

      const duration = Date.now() - startTime
      this.logger.info("DeepInfra generation successful", {
        model: request.model,
        duration,
        tokens: response.usage?.total_tokens,
      })

      // Extrahiere Text aus Response
      const firstChoice = response.choices[0]
      return firstChoice.text || firstChoice.message?.content || ""
    } catch (error) {
      const duration = Date.now() - startTime
      this.logger.error("DeepInfra generation failed", error as Error, {
        model: request.model,
        duration,
      })
      throw error
    }
  }

  /**
   * Chat Completion mit DeepInfra
   */
  async chat(messages: Array<{ role: string; content: string }>, model?: string) {
    const startTime = Date.now()

    try {
      const response = await this.circuitBreaker.execute(() =>
        this.retryPolicy.execute(() =>
          fetch(`${this.baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${this.apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: model || this.defaultModel,
              messages,
              max_tokens: 4096,
              temperature: 0.7,
            }),
          }).then(async (res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            return res.json()
          })
        ).then((result: any) => {
          if (!result.success) throw result.error
          return result.data
        })
      )

      const duration = Date.now() - startTime
      this.logger.info("DeepInfra chat successful", {
        model: model || this.defaultModel,
        duration,
      })

      const firstChoice = response.choices[0]
      return {
        content: firstChoice.message?.content || "",
        model: response.model,
        tokens: response.usage?.total_tokens,
      }
    } catch (error) {
      const duration = Date.now() - startTime
      this.logger.error("DeepInfra chat failed", error as Error, {
        duration,
      })
      throw error
    }
  }

  /**
   * HTTP Request zu DeepInfra API
   */
  private async callAPI(request: DeepInfraGenerationRequest) {
    const response = await fetch(`${this.baseUrl}/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: request.model,
        prompt: request.prompt,
        max_tokens: request.maxTokens || 4096,
        temperature: request.temperature ?? 0.7,
        top_p: request.topP ?? 0.95,
        stream: request.stream ?? false,
      }),
      signal: AbortSignal.timeout(30000),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown" }))
      throw new Error(`DeepInfra API error: ${response.status} - ${JSON.stringify(error)}`)
    }

    return response.json() as Promise<DeepInfraGenerationResponse>
  }

  /**
   * Verfügbare Modelle abrufen
   */
  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        headers: {
          "Authorization": `Bearer ${this.apiKey}`,
        },
      })

      if (!response.ok) throw new Error(`Failed to list models: ${response.status}`)

      const data = await response.json()
      return data.data?.map((m: any) => m.id) || []
    } catch (error) {
      this.logger.warn("Failed to list DeepInfra models", error as Error)
      // Return Default Models als Fallback
      return [
        "meta-llama/Meta-Llama-3.1-70B-Instruct",
        "mistralai/Mixtral-8x7B-Instruct-v0.1",
        "meta-llama/Meta-Llama-3-8B-Instruct",
      ]
    }
  }

  /**
   * Health Check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        headers: {
          "Authorization": `Bearer ${this.apiKey}`,
        },
        signal: AbortSignal.timeout(5000),
      })

      return response.ok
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
   * Setze Default Model
   */
  setDefaultModel(model: string) {
    this.defaultModel = model
  }
}

/**
 * Globale DeepInfra Instanz
 */
let globalDeepinfra: ResilientDeepInfraClient | null = null

export function getDeepinfraClient(): ResilientDeepInfraClient {
  if (!globalDeepinfra) {
    const apiKey = process.env.DEEPINFRA_API_KEY
    if (!apiKey) {
      throw new Error("DEEPINFRA_API_KEY not configured")
    }

    globalDeepinfra = new ResilientDeepInfraClient({
      apiKey,
    })
  }

  return globalDeepinfra
}
