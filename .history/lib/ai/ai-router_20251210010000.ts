/**
 * AI Router - Intelligentes Routing zwischen AI-Providern
 * ========================================================
 * Priorisiert kostenfreie/günstige Modelle:
 * 1. Google AI (Gemini 2.0 Flash) - 1500 Requests/Tag GRATIS
 * 2. HuggingFace (DeepSeek, StarCoder) - Kostenlos mit Rate-Limits
 * 3. OpenAI (GPT-4) - Fallback für komplexe Tasks
 *
 * Multi-Tenant Sicher: Verwendet company_id für Tracking
 */

import { googleAI, GOOGLE_AI_MODELS } from './google-ai'
import { HuggingFaceClient } from './huggingface'
import { selectModelForTask } from './models'

// Task-Typen für Router
export type RouterTaskType = 'chat' | 'code' | 'summarize' | 'translate' | 'analyze'

// HuggingFace Task-Typen (aus models.ts)
type HFTaskType = 'code-analysis' | 'bug-fix' | 'optimization' | 'code-generation'

export type AIProvider = 'google' | 'huggingface' | 'openai'

export interface AIRouterConfig {
  preferFree: boolean
  maxCost: number // Max $/1M tokens
  fallbackEnabled: boolean
  trackUsage: boolean
}

export interface AIRequest {
  prompt: string
  task: 'chat' | 'code' | 'summarize' | 'translate' | 'analyze'
  companyId?: string
  userId?: string
  systemPrompt?: string
  maxTokens?: number
  temperature?: number
}

export interface AIResponse {
  text: string
  provider: AIProvider
  model: string
  cost: number // Geschätzte Kosten in $
  usage?: {
    inputTokens: number
    outputTokens: number
    totalTokens: number
  }
  fallbackUsed: boolean
  latencyMs: number
}

// Default-Konfiguration: Kostenoptimiert
const DEFAULT_CONFIG: AIRouterConfig = {
  preferFree: true,
  maxCost: 0.5, // Max $0.50/1M tokens
  fallbackEnabled: true,
  trackUsage: true,
}

/**
 * AI Router Klasse
 * Routet Anfragen intelligent an den optimalen Provider
 */
export class AIRouter {
  private config: AIRouterConfig
  private usageCache: Map<string, { count: number; resetAt: Date }> = new Map()

  constructor(config: Partial<AIRouterConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Wähle den optimalen Provider basierend auf Task und Konfiguration
   */
  private selectProvider(request: AIRequest): {
    provider: AIProvider
    reason: string
  } {
    const { task } = request

    // 1. Prüfe Google AI Verfügbarkeit (1500 Requests/Tag gratis)
    const googleQuota = this.getRemainingGoogleQuota()
    if (googleQuota > 0) {
      // Google ist ideal für Chat, Summarize, Analyze
      if (['chat', 'summarize', 'analyze', 'translate'].includes(task)) {
        return {
          provider: 'google',
          reason: `Gemini 2.0 Flash - kostenlos (${googleQuota} verbleibend)`,
        }
      }
    }

    // 2. HuggingFace für Code-Tasks (kostenlos)
    if (task === 'code') {
      const hfModel = selectModelForTask('code-generation')
      if (hfModel) {
        return {
          provider: 'huggingface',
          reason: `${hfModel.name} - kostenlos für Code`,
        }
      }
    }

    // 3. Fallback auf Google für restliche Tasks
    if (googleQuota > 0) {
      return {
        provider: 'google',
        reason: 'Google AI Fallback - kostenlos',
      }
    }

    // 4. HuggingFace als zweiter Fallback
    if (this.config.fallbackEnabled) {
      return {
        provider: 'huggingface',
        reason: 'HuggingFace Fallback - kostenlos',
      }
    }

    // 5. OpenAI nur wenn wirklich nötig
    if (this.config.maxCost >= 1.0) {
      return {
        provider: 'openai',
        reason: 'OpenAI Premium - kostenpflichtig',
      }
    }

    // Default zu Google (könnte Rate-Limited sein)
    return {
      provider: 'google',
      reason: 'Letzte Möglichkeit',
    }
  }

  /**
   * Hauptmethode: Sende AI-Request an optimalen Provider
   */
  async send(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now()
    const { provider, reason } = this.selectProvider(request)

    console.log(`[AI Router] Provider: ${provider} - ${reason}`)

    let response: AIResponse

    try {
      switch (provider) {
        case 'google':
          response = await this.sendToGoogle(request, startTime)
          break
        case 'huggingface':
          response = await this.sendToHuggingFace(request, startTime)
          break
        case 'openai':
          response = await this.sendToOpenAI(request, startTime)
          break
        default:
          throw new Error(`Unbekannter Provider: ${provider}`)
      }
    } catch (error) {
      console.error(`[AI Router] ${provider} fehlgeschlagen:`, error)

      // Fallback-Kette
      if (this.config.fallbackEnabled && provider !== 'huggingface') {
        console.log('[AI Router] Versuche HuggingFace Fallback...')
        response = await this.sendToHuggingFace(request, startTime)
        response.fallbackUsed = true
      } else {
        throw error
      }
    }

    // Usage Tracking
    if (this.config.trackUsage && request.companyId) {
      this.trackUsage(request.companyId, response)
    }

    return response
  }

  /**
   * Google AI (Gemini) Request
   */
  private async sendToGoogle(request: AIRequest, startTime: number): Promise<AIResponse> {
    const result = await googleAI.chat(request.prompt, {
      model: 'gemini-2.0-flash-exp',
      systemPrompt: request.systemPrompt,
      maxTokens: request.maxTokens,
      temperature: request.temperature,
    })

    this.incrementGoogleUsage()

    return {
      text: result.text,
      provider: 'google',
      model: result.model,
      cost: 0, // Kostenlos
      usage: result.usage
        ? {
            inputTokens: result.usage.promptTokenCount,
            outputTokens: result.usage.candidatesTokenCount,
            totalTokens: result.usage.totalTokenCount,
          }
        : undefined,
      fallbackUsed: false,
      latencyMs: Date.now() - startTime,
    }
  }

  /**
   * HuggingFace Request
   */
  private async sendToHuggingFace(request: AIRequest, startTime: number): Promise<AIResponse> {
    // Mappe Task auf HuggingFace TaskType
    const taskMap: Record<AIRequest['task'], HFTaskType> = {
      chat: 'code-analysis', // HF hat kein 'chat', nutze code-analysis
      code: 'code-generation',
      summarize: 'code-analysis', // Nutze code-analysis als Fallback
      translate: 'code-analysis',
      analyze: 'code-analysis',
    }

    const hfTask = taskMap[request.task] || 'code-analysis'
    const model = selectModelForTask(hfTask)

    // Erstelle Client-Instanz
    const hfClient = new HuggingFaceClient()
    const result = await hfClient.generate(
      request.prompt,
      hfTask,
      model?.id,
      request.maxTokens
    )

    return {
      text: result,
      provider: 'huggingface',
      model: model?.modelId || 'unknown',
      cost: 0, // Kostenlos
      fallbackUsed: false,
      latencyMs: Date.now() - startTime,
    }
  }

  /**
   * OpenAI Request (Premium, kostenpflichtig)
   */
  private async sendToOpenAI(_request: AIRequest, _startTime: number): Promise<AIResponse> {
    // TODO: OpenAI Client implementieren
    // Für jetzt werfen wir einen Fehler und nutzen Fallback
    throw new Error('OpenAI Client noch nicht implementiert - nutze Fallback')
  }

  /**
   * Google API Quota Management
   */
  private getRemainingGoogleQuota(): number {
    const today = new Date().toDateString()
    const cache = this.usageCache.get(`google-${today}`)

    if (!cache) {
      return GOOGLE_AI_MODELS['gemini-2.0-flash-exp'].freeQuota
    }

    return Math.max(0, GOOGLE_AI_MODELS['gemini-2.0-flash-exp'].freeQuota - cache.count)
  }

  private incrementGoogleUsage(): void {
    const today = new Date().toDateString()
    const key = `google-${today}`
    const cache = this.usageCache.get(key)

    if (cache) {
      cache.count++
    } else {
      this.usageCache.set(key, {
        count: 1,
        resetAt: new Date(new Date().setHours(24, 0, 0, 0)),
      })
    }
  }

  /**
   * Usage Tracking für Company
   */
  private trackUsage(companyId: string, response: AIResponse): void {
    const key = `${companyId}-${new Date().toISOString().slice(0, 7)}` // YYYY-MM
    console.log(
      `[AI Router] Tracking: ${key} - ${response.provider} - ${
        response.usage?.totalTokens || 0
      } tokens`
    )
    // TODO: In Supabase speichern für Billing/Analytics
  }

  /**
   * Schnell-Methoden für häufige Tasks
   */
  async chat(prompt: string, options?: Partial<AIRequest>): Promise<string> {
    const response = await this.send({ prompt, task: 'chat', ...options })
    return response.text
  }

  async code(prompt: string, options?: Partial<AIRequest>): Promise<string> {
    const response = await this.send({ prompt, task: 'code', ...options })
    return response.text
  }

  async summarize(text: string, options?: Partial<AIRequest>): Promise<string> {
    const response = await this.send({
      prompt: `Fasse zusammen:\n\n${text}`,
      task: 'summarize',
      ...options,
    })
    return response.text
  }
}

// Singleton für einfache Nutzung
let routerInstance: AIRouter | null = null

export function getAIRouter(config?: Partial<AIRouterConfig>): AIRouter {
  if (!routerInstance) {
    routerInstance = new AIRouter(config)
  }
  return routerInstance
}

// Convenience exports
export const aiRouter = {
  send: (request: AIRequest) => getAIRouter().send(request),
  chat: (prompt: string, options?: Partial<AIRequest>) => getAIRouter().chat(prompt, options),
  code: (prompt: string, options?: Partial<AIRequest>) => getAIRouter().code(prompt, options),
  summarize: (text: string, options?: Partial<AIRequest>) => getAIRouter().summarize(text, options),
}
