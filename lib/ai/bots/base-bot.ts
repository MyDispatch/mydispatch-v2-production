/**
 * BASE BOT CLASS
 * ===============
 * Basis-Klasse für alle MyDispatch AI-Bots
 * Mit Hugging Face Integration und sauberer Antwortformatierung
 */

import { getHuggingFaceClient, HuggingFaceClient } from "../huggingface"

export interface BotTask {
  id: string
  type: "bug-fix" | "optimization" | "code-generation" | "analysis" | "chat"
  description: string
  area: string
  priority?: "low" | "medium" | "high" | "critical"
}

export interface BotResponse {
  success: boolean
  message: string
  data?: any
  timestamp: string
}

export interface ChangeRequest {
  requesterBot: string
  type: string
  title: string
  description: string
  justification: string
  priority: "low" | "medium" | "high" | "critical"
}

/**
 * Formatiert Bot-Antworten für saubere Darstellung
 * Entfernt Markdown-Syntax und strukturiert Text ordentlich
 */
export function formatBotResponse(text: string): string {
  if (!text) return ""

  let formatted = text

  // Entferne Markdown-Sternchen für Bold/Italic
  formatted = formatted.replace(/\*\*\*(.*?)\*\*\*/g, "$1")
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, "$1")
  formatted = formatted.replace(/\*(.*?)\*/g, "$1")

  // Entferne Markdown-Unterstriche für Bold/Italic
  formatted = formatted.replace(/___(.*?)___/g, "$1")
  formatted = formatted.replace(/__(.*?)__/g, "$1")
  formatted = formatted.replace(/_(.*?)_/g, "$1")

  // Ersetze Markdown-Listen durch saubere Aufzählungen
  formatted = formatted.replace(/^\s*[-*+]\s+/gm, "• ")
  formatted = formatted.replace(/^\s*\d+\.\s+/gm, (match) => {
    const num = match.match(/\d+/)
    return `${num}. `
  })

  // Entferne Markdown-Überschriften aber behalte Text
  formatted = formatted.replace(/^#{1,6}\s+(.*)$/gm, "$1")

  // Entferne Code-Backticks (inline)
  formatted = formatted.replace(/`([^`]+)`/g, "$1")

  // Entferne Code-Blöcke aber behalte Inhalt
  formatted = formatted.replace(/```[\w]*\n?([\s\S]*?)```/g, "$1")

  // Ersetze mehrfache Leerzeilen durch maximal zwei
  formatted = formatted.replace(/\n{3,}/g, "\n\n")

  // Entferne führende/trailing Whitespace
  formatted = formatted.trim()

  return formatted
}

/**
 * Basis-Klasse für alle MyDispatch Bots
 */
export abstract class BaseBot {
  protected name: string
  protected description: string
  protected hfClient: HuggingFaceClient
  protected systemPrompt: string

  constructor(name: string, description: string, systemPrompt: string) {
    this.name = name
    this.description = description
    this.systemPrompt = systemPrompt
    this.hfClient = getHuggingFaceClient()
  }

  /**
   * Generiere AI-Antwort mit Hugging Face
   */
  protected async generateResponse(
    prompt: string,
    taskType: "code-analysis" | "bug-fix" | "optimization" | "code-generation" = "code-generation",
    maxTokens: number = 1024
  ): Promise<string> {
    try {
      const fullPrompt = `${this.systemPrompt}\n\n${prompt}`
      const result = await this.hfClient.generate(fullPrompt, taskType, undefined, maxTokens)
      return formatBotResponse(result.text)
    } catch (error: any) {
      console.error(`[${this.name}] Fehler bei AI-Generierung:`, error.message)
      return this.getFallbackResponse(prompt)
    }
  }

  /**
   * Fallback-Antwort wenn AI nicht verfügbar
   */
  protected abstract getFallbackResponse(prompt: string): string

  /**
   * Erstelle strukturierte Bot-Antwort
   */
  protected createResponse(success: boolean, message: string, data?: any): BotResponse {
    return {
      success,
      message: formatBotResponse(message),
      data,
      timestamp: new Date().toISOString(),
    }
  }

  /**
   * Log-Funktion für Debugging
   */
  protected log(message: string, level: "info" | "warn" | "error" = "info"): void {
    const prefix = `[${this.name}]`
    switch (level) {
      case "warn":
        console.warn(prefix, message)
        break
      case "error":
        console.error(prefix, message)
        break
      default:
        console.log(prefix, message)
    }
  }
}
