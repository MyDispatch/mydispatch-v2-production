/**
 * MyDispatch AI Bot System
 * ========================
 * Zentraler Export für alle AI-Bots
 * Integriert mit Hugging Face API
 */

// Base Bot & Utilities
export { BaseBot, formatBotResponse } from "./base-bot"
export type { BotTask, BotResponse, ChangeRequest } from "./base-bot"

// Master Bot - Systemweiter Verantwortungsträger
export { MasterBot } from "./master-bot"

// System Bot - Automatische Wartung
export { SystemBot } from "./system-bot"
export type { SystemTask, ExecutionResult } from "./system-bot"

// Quality Bot - Qualitätssicherung
export { QualityBot } from "./quality-bot"
export type { QualityReport } from "./quality-bot"

// Prompt Optimization Bot - Prompt-Verbesserung
export { PromptOptimizationBot } from "./prompt-optimization-bot"
export type { PromptAnalysis, TestResult } from "./prompt-optimization-bot"

/**
 * Bot Factory - Erstelle Bot-Instanzen
 */
export function createBot(type: "master" | "system" | "quality" | "prompt") {
  switch (type) {
    case "master":
      return new (require("./master-bot").MasterBot)()
    case "system":
      return new (require("./system-bot").SystemBot)()
    case "quality":
      return new (require("./quality-bot").QualityBot)()
    case "prompt":
      return new (require("./prompt-optimization-bot").PromptOptimizationBot)()
    default:
      throw new Error(`Unknown bot type: ${type}`)
  }
}

/**
 * Initialize All Bots - Für Self-Heal System
 */
export async function initializeAllBots() {
  const { MasterBot } = await import("./master-bot")
  const { SystemBot } = await import("./system-bot")
  const { QualityBot } = await import("./quality-bot")
  const { PromptOptimizationBot } = await import("./prompt-optimization-bot")

  return {
    master: new MasterBot(),
    system: new SystemBot(),
    quality: new QualityBot(),
    prompt: new PromptOptimizationBot(),
  }
}
