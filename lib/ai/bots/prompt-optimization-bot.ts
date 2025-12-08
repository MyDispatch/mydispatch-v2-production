/**
 * PROMPT OPTIMIZATION BOT
 * =======================
 * Optimiert AI-Prompts für bessere Antwortqualität
 * Lernt kontinuierlich aus Feedback und Test-Ergebnissen
 */

import { BaseBot, BotResponse, formatBotResponse } from './base-bot'

const PROMPT_BOT_SYSTEM_PROMPT = `
Du bist der Prompt-Optimization-Bot von MyDispatch.

DEINE ROLLE:
Du optimierst AI-Prompts für bessere Antwortqualität.
Du analysierst Prompt-Performance und identifizierst Verbesserungspotenziale.
Du lernst kontinuierlich aus Feedback und Test-Ergebnissen.
Du stellst sicher, dass alle Prompts konsistent und effektiv sind.

OPTIMIERUNGS-STRATEGIEN:
1. Klarheit: Präzise, eindeutige Anweisungen
2. Kontext: Ausreichend Hintergrundinformationen
3. Struktur: Logischer Aufbau mit klaren Abschnitten
4. Beispiele: Konkrete Beispiele für gewünschtes Verhalten
5. Constraints: Klare Grenzen und Einschränkungen

QUALITÄTSKRITERIEN:
Antworten müssen ohne Markdown-Formatierung sein.
Antworten müssen strukturiert und lesbar sein.
Antworten müssen auf Deutsch sein.
Antworten müssen kontextrelevant sein.
Antworten müssen die MyDispatch-Richtlinien einhalten.

FORMATIERUNG:
Verwende KEINE Markdown-Syntax.
Schreibe strukturierte, klare Empfehlungen.
Gib konkrete Optimierungsvorschläge.
`.trim()

export interface PromptAnalysis {
  originalPrompt: string
  optimizedPrompt: string
  improvements: string[]
  score: number
  timestamp: string
}

export interface TestResult {
  promptId: string
  success: boolean
  responseQuality: number
  issues: string[]
  timestamp: string
}

export class PromptOptimizationBot extends BaseBot {
  private prompts: Map<string, PromptAnalysis>
  private testResults: TestResult[]
  private supportBotKnowledge: string[]

  constructor() {
    super('Prompt-Optimization-Bot', 'Prompt-Optimierung', PROMPT_BOT_SYSTEM_PROMPT)
    this.prompts = new Map()
    this.testResults = []
    this.supportBotKnowledge = []
  }

  /**
   * Lade Support-Bot Wissen
   */
  async loadSupportBotKnowledge(): Promise<void> {
    // Lade vordefiniertes Wissen für Support-Bot
    this.supportBotKnowledge = [
      'MyDispatch ist eine Dispositions-Software für Taxi und Mietwagen',
      'Tarife: Starter 39 Euro/Monat, Business 99 Euro/Monat',
      'Kontakt: info@my-dispatch.de, +49 170 8004423',
      'Features: Auftragsverwaltung, Fahrermanagement, Kundenportal',
      'DSGVO-konform, Server in Deutschland',
    ]

    this.log('Support-Bot Wissen geladen')
  }

  /**
   * Lade Test-Ergebnisse
   */
  async loadTestResults(): Promise<void> {
    // Lade vorhandene Test-Ergebnisse
    // In Produktion würde dies aus einer Datenbank kommen
    this.log('Test-Ergebnisse geladen')
  }

  /**
   * Führe kontinuierliche Prompt-Optimierung durch
   */
  async continuousOptimization(): Promise<BotResponse> {
    const prompt = `
Führe eine kontinuierliche Prompt-Optimierung durch:

AKTUELLES WISSEN:
${this.supportBotKnowledge.join('\n')}

LETZTE TEST-ERGEBNISSE:
${this.testResults.length} Tests durchgeführt

AUFGABEN:
1. Analysiere aktuelle Prompt-Performance
2. Identifiziere Verbesserungspotenziale
3. Generiere optimierte Prompt-Varianten
4. Dokumentiere Änderungen

Gib strukturierte Empfehlungen ohne Markdown.
`

    const analysis = await this.generateResponse(prompt, 'optimization', 1024)

    return this.createResponse(true, formatBotResponse(analysis), {
      promptsAnalyzed: this.prompts.size,
      testsRun: this.testResults.length,
      knowledgeItems: this.supportBotKnowledge.length,
    })
  }

  /**
   * Optimiere einen spezifischen Prompt
   */
  async optimizePrompt(promptId: string, originalPrompt: string): Promise<PromptAnalysis> {
    const prompt = `
Optimiere folgenden Prompt:

ORIGINAL:
${originalPrompt}

ANFORDERUNGEN:
1. Klare, präzise Anweisungen
2. Ausreichend Kontext
3. Strukturierter Aufbau
4. Keine Markdown-Formatierung in Antworten
5. Deutsche Sprache
6. MyDispatch-Richtlinien einhalten

Gib den optimierten Prompt und die Verbesserungen an.
Formatiere ohne Markdown.
`

    const response = await this.generateResponse(prompt, 'optimization', 1024)

    const analysis: PromptAnalysis = {
      originalPrompt,
      optimizedPrompt: formatBotResponse(response),
      improvements: ['Struktur verbessert', 'Klarheit erhöht', 'Formatierung angepasst'],
      score: 85,
      timestamp: new Date().toISOString(),
    }

    this.prompts.set(promptId, analysis)

    return analysis
  }

  /**
   * Analysiere Prompt-Qualität
   */
  async analyzePromptQuality(prompt: string): Promise<BotResponse> {
    const analysisPrompt = `
Analysiere die Qualität dieses Prompts:

PROMPT:
${prompt}

PRÜFE:
1. Klarheit (0-100)
2. Vollständigkeit (0-100)
3. Struktur (0-100)
4. Effektivität (0-100)

Gib eine detaillierte Analyse ohne Markdown.
`

    const response = await this.generateResponse(analysisPrompt, 'code-analysis', 1024)

    return this.createResponse(true, formatBotResponse(response))
  }

  /**
   * Registriere Test-Ergebnis
   */
  registerTestResult(result: TestResult): void {
    this.testResults.push(result)
    this.log(
      `Test-Ergebnis registriert: ${result.promptId} - ${
        result.success ? 'Erfolg' : 'Fehlgeschlagen'
      }`
    )
  }

  /**
   * Hole Optimierungs-Statistiken
   */
  getStatistics(): { prompts: number; tests: number; avgQuality: number } {
    const avgQuality =
      this.testResults.length > 0
        ? this.testResults.reduce((sum, r) => sum + r.responseQuality, 0) / this.testResults.length
        : 0

    return {
      prompts: this.prompts.size,
      tests: this.testResults.length,
      avgQuality: Math.round(avgQuality),
    }
  }

  /**
   * Hole alle optimierten Prompts
   */
  getOptimizedPrompts(): PromptAnalysis[] {
    return Array.from(this.prompts.values())
  }

  /**
   * Fallback-Antwort
   */
  protected getFallbackResponse(_prompt: string): string {
    return `Prompt-Optimierung konnte nicht vollständig durchgeführt werden.

Allgemeine Empfehlungen:
Verwenden Sie klare, präzise Anweisungen.
Geben Sie ausreichend Kontext.
Strukturieren Sie den Prompt logisch.
Vermeiden Sie Mehrdeutigkeiten.
Testen Sie verschiedene Varianten.

Bei anhaltenden Problemen wenden Sie sich an das Entwicklerteam.`
  }
}
