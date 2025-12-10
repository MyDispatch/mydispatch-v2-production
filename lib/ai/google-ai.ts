/**
 * Google AI (Gemini) Client
 * =========================
 * Kostenfreier AI-Client für MyDispatch
 * Nutzt Google AI Studio API (Gemini 2.0 Flash, 1.5 Pro)
 *
 * Kostenfrei: 1500 Requests/Tag (Gemini 2.0 Flash)
 * Dokumentation: https://ai.google.dev/
 */

export interface GoogleAIConfig {
  apiKey: string
  model: 'gemini-2.0-flash-exp' | 'gemini-1.5-flash' | 'gemini-1.5-pro'
  maxTokens: number
  temperature: number
}

export interface GoogleAIMessage {
  role: 'user' | 'model'
  parts: { text: string }[]
}

export interface GoogleAIRequest {
  contents: GoogleAIMessage[]
  generationConfig?: {
    temperature?: number
    topK?: number
    topP?: number
    maxOutputTokens?: number
    stopSequences?: string[]
  }
  safetySettings?: Array<{
    category: string
    threshold: string
  }>
}

export interface GoogleAIResponse {
  candidates: {
    content: {
      parts: { text: string }[]
      role: string
    }
    finishReason: string
    index: number
    safetyRatings: {
      category: string
      probability: string
    }[]
  }[]
  promptFeedback?: {
    safetyRatings: {
      category: string
      probability: string
    }[]
  }
  usageMetadata?: {
    promptTokenCount: number
    candidatesTokenCount: number
    totalTokenCount: number
  }
}

// Modell-Konfigurationen
export const GOOGLE_AI_MODELS = {
  'gemini-2.0-flash-exp': {
    name: 'Gemini 2.0 Flash (Experimental)',
    maxTokens: 8192,
    contextWindow: 1048576, // 1M tokens!
    freeQuota: 1500, // Requests/Tag
    costPer1M: 0, // Kostenfrei
    useCases: ['chat', 'code-analysis', 'summarization', 'translation'],
  },
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash',
    maxTokens: 8192,
    contextWindow: 1048576,
    freeQuota: 1500,
    costPer1M: 0.075, // $0.075/1M tokens (sehr günstig)
    useCases: ['fast-responses', 'simple-tasks', 'chat'],
  },
  'gemini-1.5-pro': {
    name: 'Gemini 1.5 Pro',
    maxTokens: 8192,
    contextWindow: 2097152, // 2M tokens!
    freeQuota: 50, // Weniger frei
    costPer1M: 1.25, // $1.25/1M tokens
    useCases: ['complex-analysis', 'long-documents', 'reasoning'],
  },
} as const

export class GoogleAIClient {
  private apiKey: string
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models'
  private defaultModel: keyof typeof GOOGLE_AI_MODELS = 'gemini-2.0-flash-exp'

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_AI_API_KEY || ''
    if (!this.apiKey) {
      console.warn('GOOGLE_AI_API_KEY nicht gesetzt. Google AI-Calls werden fehlschlagen.')
    }
  }

  /**
   * Sende Chat-Nachricht an Gemini
   */
  async chat(
    prompt: string,
    options: {
      model?: keyof typeof GOOGLE_AI_MODELS
      systemPrompt?: string
      history?: GoogleAIMessage[]
      maxTokens?: number
      temperature?: number
    } = {}
  ): Promise<{ text: string; model: string; usage?: GoogleAIResponse['usageMetadata'] }> {
    const model = options.model || this.defaultModel
    const modelConfig = GOOGLE_AI_MODELS[model]

    // Baue Nachrichten-Array
    const messages: GoogleAIMessage[] = []

    // System-Prompt als erste User-Nachricht (Gemini hat keinen system role)
    if (options.systemPrompt) {
      messages.push({
        role: 'user',
        parts: [{ text: `[System-Anweisung] ${options.systemPrompt}` }],
      })
      messages.push({
        role: 'model',
        parts: [{ text: 'Verstanden. Ich werde diese Anweisungen befolgen.' }],
      })
    }

    // History hinzufügen
    if (options.history) {
      messages.push(...options.history)
    }

    // Aktuelle Nachricht
    messages.push({
      role: 'user',
      parts: [{ text: prompt }],
    })

    const request: GoogleAIRequest = {
      contents: messages,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: Math.min(options.maxTokens ?? 4096, modelConfig.maxTokens),
        topK: 40,
        topP: 0.95,
      },
    }

    const url = `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Google AI Fehler: ${error.error?.message || response.statusText}`)
      }

      const data: GoogleAIResponse = await response.json()

      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('Keine Antwort von Google AI erhalten')
      }

      const text = data.candidates[0].content.parts.map((p) => p.text).join('')

      return {
        text,
        model: model,
        usage: data.usageMetadata,
      }
    } catch (error) {
      console.error('Google AI Fehler:', error)
      throw error
    }
  }

  /**
   * Code-Analyse mit Gemini
   */
  async analyzeCode(
    code: string,
    task: 'review' | 'explain' | 'optimize' | 'fix-bugs' | 'document' = 'review'
  ): Promise<string> {
    const taskPrompts = {
      review:
        'Analysiere diesen Code und gib konstruktives Feedback zu Qualität, Sicherheit und Best Practices.',
      explain: 'Erkläre diesen Code verständlich. Was macht er und wie funktioniert er?',
      optimize: 'Schlage Optimierungen für Performance und Lesbarkeit vor.',
      'fix-bugs': 'Identifiziere potenzielle Bugs und Probleme. Zeige Fixes.',
      document: 'Generiere JSDoc/TSDoc Dokumentation für diesen Code.',
    }

    const { text } = await this.chat(`${taskPrompts[task]}\n\n\`\`\`\n${code}\n\`\`\``, {
      model: 'gemini-2.0-flash-exp',
      temperature: 0.3,
      systemPrompt:
        'Du bist ein erfahrener Senior Software Engineer. Antworte präzise und auf Deutsch.',
    })

    return text
  }

  /**
   * Schnelle Zusammenfassung
   */
  async summarize(text: string, maxLength: number = 200): Promise<string> {
    const { text: summary } = await this.chat(
      `Fasse folgenden Text in maximal ${maxLength} Wörtern zusammen:\n\n${text}`,
      {
        model: 'gemini-2.0-flash-exp',
        temperature: 0.3,
        maxTokens: 500,
      }
    )

    return summary
  }

  /**
   * Prüfe API-Verfügbarkeit
   */
  async healthCheck(): Promise<{ ok: boolean; model: string; message?: string }> {
    try {
      const { text, model } = await this.chat('Antworte nur mit: OK', {
        model: 'gemini-2.0-flash-exp',
        maxTokens: 10,
        temperature: 0,
      })

      return {
        ok: text.toLowerCase().includes('ok'),
        model,
      }
    } catch (error) {
      return {
        ok: false,
        model: 'gemini-2.0-flash-exp',
        message: error instanceof Error ? error.message : 'Unbekannter Fehler',
      }
    }
  }
}

// Singleton-Instanz
let googleAIClient: GoogleAIClient | null = null

export function getGoogleAIClient(): GoogleAIClient {
  if (!googleAIClient) {
    googleAIClient = new GoogleAIClient()
  }
  return googleAIClient
}

// Export für einfache Verwendung
export const googleAI = {
  chat: (prompt: string, options?: Parameters<GoogleAIClient['chat']>[1]) =>
    getGoogleAIClient().chat(prompt, options),
  analyzeCode: (code: string, task?: Parameters<GoogleAIClient['analyzeCode']>[1]) =>
    getGoogleAIClient().analyzeCode(code, task),
  summarize: (text: string, maxLength?: number) => getGoogleAIClient().summarize(text, maxLength),
  healthCheck: () => getGoogleAIClient().healthCheck(),
}
