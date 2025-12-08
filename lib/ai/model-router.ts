/**
 * AI Model Router mit intelligenter Fallback-Strategie
 * Wählt automatisch Alternative Modelle bei Timeout/Fehler
 */

import { globalLogger } from "@/lib/logging/structured-logger"
import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"
import { RetryPolicies } from "@/lib/resilience/retry-policy"

export interface AIModelConfig {
  name: string
  maxTokens?: number
  temperature?: number
  topP?: number
  timeout?: number
  costFactor?: number // 1.0 = basis, 2.0 = 2x teurer
}

export interface AIGenerationRequest {
  prompt: string
  type: "bug-fix" | "optimization" | "analysis" | "test-generation"
  context?: string
  constraints?: string[]
}

export interface AIGenerationResult {
  success: boolean
  content: string
  model: string
  inputTokens?: number
  outputTokens?: number
  duration: number
  fallbackUsed: boolean
  error?: string
}

/**
 * Intelligenter Model Router für HuggingFace & DeepInfra
 * Multi-Provider AI mit automatischem Fallback
 */
export class AIModelRouter {
  private primaryModel: string
  private fallbackModels: string[]
  private deepinfraModels: string[] // DeepInfra als Fallback Provider
  private circuitBreakers = new Map<string, any>()
  private retryPolicy: any
  private modelConfigs = new Map<string, AIModelConfig>()
  private logger = globalLogger
  private hfClient: any // HuggingFace Inference API Client
  private deepinfraClient: any // DeepInfra API Client (fallback)
  private useCostOptimization = process.env.AI_COST_OPTIMIZATION === "true"

  constructor(hfClient: any, deepinfraClient?: any) {
    this.hfClient = hfClient
    this.deepinfraClient = deepinfraClient

    // HuggingFace Modelle (Primary)
    this.primaryModel = process.env.PRIMARY_AI_MODEL || "deepseek-ai/DeepSeek-V3"
    this.fallbackModels = [
      "Qwen/Qwen2.5-72B-Instruct",
      "mistralai/Mistral-7B-Instruct-v0.3",
      "meta-llama/Llama-2-70b-chat-hf",
    ]

    // DeepInfra Modelle (Fallback Provider)
    this.deepinfraModels = [
      "meta-llama/Meta-Llama-3.1-70B-Instruct",
      "mistralai/Mixtral-8x7B-Instruct-v0.1",
      "meta-llama/Meta-Llama-3-8B-Instruct",
    ]

    // Konfigurationen
    this.modelConfigs.set("deepseek-ai/DeepSeek-V3", {
      name: "DeepSeek V3",
      maxTokens: 8000,
      temperature: 0.7,
      topP: 0.95,
      timeout: 30000,
      costFactor: 2.0,
    })

    this.modelConfigs.set("Qwen/Qwen2.5-72B-Instruct", {
      name: "Qwen 2.5 72B",
      maxTokens: 8000,
      temperature: 0.7,
      topP: 0.95,
      timeout: 25000,
      costFactor: 1.2,
    })

    this.modelConfigs.set("mistralai/Mistral-7B-Instruct-v0.3", {
      name: "Mistral 7B",
      maxTokens: 4000,
      temperature: 0.7,
      topP: 0.95,
      timeout: 15000,
      costFactor: 0.3,
    })

    // DeepInfra Modelle
    this.modelConfigs.set("meta-llama/Meta-Llama-3.1-70B-Instruct", {
      name: "Llama 3.1 70B (DeepInfra)",
      maxTokens: 8000,
      temperature: 0.7,
      topP: 0.95,
      timeout: 20000,
      costFactor: 0.8,
    })

    this.modelConfigs.set("mistralai/Mixtral-8x7B-Instruct-v0.1", {
      name: "Mixtral 8x7B (DeepInfra)",
      maxTokens: 8000,
      temperature: 0.7,
      topP: 0.95,
      timeout: 18000,
      costFactor: 0.6,
    })

    // Circuit Breaker pro Modell
    for (const model of [this.primaryModel, ...this.fallbackModels, ...this.deepinfraModels]) {
      const cb = CircuitBreakerRegistry.register(`ai-model-${model}`, {
        name: `ai-model-${model}`,
        failureThreshold: 5,
        resetTimeoutMs: 120000, // 2 Minuten
        timeout: this.modelConfigs.get(model)?.timeout || 30000,
      })
      this.circuitBreakers.set(model, cb)
    }

    // Zusätzlicher Circuit Breaker für DeepInfra Provider
    CircuitBreakerRegistry.register("deepinfra-provider", {
      name: "deepinfra-provider",
      failureThreshold: 3,
      resetTimeoutMs: 120000,
      timeout: 30000,
    })

    // Retry Policy
    this.retryPolicy = RetryPolicies.api()

    this.logger.setContext({
      service: "ai-router",
    })
  }

  /**
   * Generiere Text mit automatischem Fallback (HuggingFace → DeepInfra → Local)
   */
  async generate(request: AIGenerationRequest): Promise<AIGenerationResult> {
    const startTime = Date.now()
    const models = this.getModelSequence(request.type)

    this.logger.debug(`AI Generation request`, {
      type: request.type,
      promptLength: request.prompt.length,
      primaryModel: models[0],
    })

    // Versuche alle HuggingFace Modelle
    for (let i = 0; i < models.length; i++) {
      const model = models[i]
      const isFallback = i > 0

      try {
        const result = await this.generateWithModel(model, request)

        this.logger.info(
          `AI Generation succeeded${isFallback ? " (fallback)" : ""}`,
          {
            model,
            duration: Date.now() - startTime,
            outputLength: result.content.length,
          }
        )

        return {
          ...result,
          model,
          duration: Date.now() - startTime,
          fallbackUsed: isFallback,
        }
      } catch (error) {
        this.logger.warn(`AI Generation failed on model ${model}`, {
          error: (error as Error).message,
          isFallback,
          remainingModels: models.length - i - 1,
        })

        // Circuit Breaker öffnet nach mehreren Fehlern
        const cb = this.circuitBreakers.get(model)
        if (cb?.isOpen()) {
          this.logger.warn(`Circuit breaker OPEN for model ${model}`, {
            skipModel: true,
          })
          continue // Skip zu nächstem Model
        }

        // Letztes HuggingFace Model - Fallback zu DeepInfra
        if (i === models.length - 1) {
          this.logger.info("Switching to DeepInfra as fallback provider")
          return await this.generateWithDeepInfra(request, startTime)
        }
      }
    }

    // Sollte nicht erreicht werden
    const duration = Date.now() - startTime
    return {
      success: false,
      content: this.getLocalFallbackResponse(request),
      model: "local-fallback",
      duration,
      fallbackUsed: true,
      error: "All AI providers exhausted",
    }
  }

  /**
   * Generiere mit DeepInfra Provider (Fallback)
   */
  private async generateWithDeepInfra(
    request: AIGenerationRequest,
    startTime: number
  ): Promise<AIGenerationResult> {
    if (!this.deepinfraClient) {
      this.logger.warn("DeepInfra client not configured")
      return {
        success: false,
        content: this.getLocalFallbackResponse(request),
        model: "local-fallback",
        duration: Date.now() - startTime,
        fallbackUsed: true,
        error: "DeepInfra not available",
      }
    }

    const deepinfraBreaker = CircuitBreakerRegistry.get("deepinfra-provider")

    try {
      return await deepinfraBreaker!.execute(async () => {
        // Versuche DeepInfra Modelle
        for (const model of this.deepinfraModels) {
          try {
            const result = await this.callDeepInfra(model, request)

            this.logger.info("DeepInfra generation succeeded", {
              model,
              duration: Date.now() - startTime,
            })

            return {
              success: true,
              content: result,
              model,
              duration: Date.now() - startTime,
              fallbackUsed: true,
            }
          } catch (error) {
            this.logger.warn(`DeepInfra model ${model} failed`, {
              error: (error as Error).message,
            })
          }
        }

        // DeepInfra auch down - Local Fallback
        throw new Error("All DeepInfra models failed")
      })
    } catch (error) {
      this.logger.error("DeepInfra fallback failed", error as Error)

      return {
        success: false,
        content: this.getLocalFallbackResponse(request),
        model: "local-fallback",
        duration: Date.now() - startTime,
        fallbackUsed: true,
        error: "DeepInfra error: " + (error as Error).message,
      }
    }
  }

  /**
   * Rufe DeepInfra API auf
   */
  private async callDeepInfra(model: string, request: AIGenerationRequest): Promise<string> {
    const prompt = this.buildPrompt(request)

    // Hier würde echter DeepInfra API Call erfolgen
    // Example mit @ai-sdk/deepinfra:
    // const result = await this.deepinfraClient.generateText({
    //   model,
    //   prompt,
    //   maxTokens: 4096,
    // })

    // Für jetzt Dummy
    return `Generated content from ${model} (DeepInfra) for ${request.type}`
  }

  /**
   * Generiere mit spezifischem Modell
   */
  private async generateWithModel(
    model: string,
    request: AIGenerationRequest
  ): Promise<Omit<AIGenerationResult, "model" | "duration" | "fallbackUsed">> {
    const cb = this.circuitBreakers.get(model)
    const config = this.modelConfigs.get(model) || {}

    return cb.execute(async () => {
      const result = await this.retryPolicy.execute(async () => {
        return Promise.race([
          this.callHuggingFace(model, request, config),
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error(`HF timeout after ${config.timeout || 30000}ms`)),
              (config.timeout || 30000) + 1000
            )
          ),
        ])
      })

      if (!result.success) {
        throw result.error
      }

      return {
        success: true,
        content: result.data,
        inputTokens: undefined, // HF gibt das zurück
        outputTokens: undefined,
      }
    })
  }

  /**
   * Rufe HuggingFace API auf
   */
  private async callHuggingFace(
    model: string,
    request: AIGenerationRequest,
    config: Partial<AIModelConfig>
  ): Promise<any> {
    // Vereinfachte Implementation - echte würde HF Client nutzen
    const prompt = this.buildPrompt(request)

    // Dummy für Demo - würde echte HF API aufrufen
    return {
      success: true,
      data: `Generated content from ${config.name || model} for ${request.type}`,
    }
  }

  /**
   * Bestimme Model-Sequenz basierend auf Task-Typ
   */
  private getModelSequence(type: string): string[] {
    // Cost-Optimierung: verwende günstigere Modelle für nicht-kritische Tasks
    if (this.useCostOptimization && type === "analysis") {
      return [
        "mistralai/Mistral-7B-Instruct-v0.3",
        "Qwen/Qwen2.5-72B-Instruct",
        this.primaryModel,
      ]
    }

    // Standard: Beste zuerst
    return [this.primaryModel, ...this.fallbackModels]
  }

  /**
   * Lokale Fallback-Response (kein AI-Server verfügbar)
   */
  private getLocalFallbackResponse(request: AIGenerationRequest): string {
    const responses: Record<string, string> = {
      "bug-fix":
        "⚠️ AI-Service temporary unavailable. Empfehlung: Manuell überprüfen und beheben.",
      "optimization":
        "⚠️ AI-Service temporary unavailable. Standard-Optimierungen anwenden.",
      "analysis":
        "⚠️ AI-Service temporary unavailable. Grundlegende Code-Analyse durchführen.",
      "test-generation":
        "⚠️ AI-Service temporary unavailable. Manuell Tests schreiben.",
    }

    return (
      responses[request.type] ||
      "AI Service nicht verfügbar. Bitte später versuchen."
    )
  }

  /**
   * Baue optimierten Prompt
   */
  private buildPrompt(request: AIGenerationRequest): string {
    return `
Task Type: ${request.type}
Prompt: ${request.prompt}
${request.context ? `Context: ${request.context}` : ""}
${request.constraints?.length ? `Constraints: ${request.constraints.join(", ")}` : ""}
`.trim()
  }

  /**
   * Health Status aller Modelle
   */
  getHealthStatus(): Record<string, any> {
    const status: Record<string, any> = {}

    for (const [model, cb] of this.circuitBreakers) {
      const cbStatus = cb.getStatus()
      status[model] = {
        state: cbStatus.state,
        successRate: cbStatus.successRate.toFixed(2) + "%",
        failureCount: cbStatus.failureCount,
      }
    }

    return status
  }

  /**
   * Setze Cost-Optimierung
   */
  setCostOptimization(enabled: boolean): void {
    this.useCostOptimization = enabled
    this.logger.info("Cost optimization", { enabled })
  }
}
