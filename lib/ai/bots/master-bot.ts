/**
 * MASTER BOT
 * ==========
 * Systemweiter Verantwortungsträger für MyDispatch
 * Koordiniert alle anderen Bots und trifft strategische Entscheidungen
 */

import { BaseBot, BotResponse, ChangeRequest, formatBotResponse } from './base-bot'

const MASTER_BOT_SYSTEM_PROMPT = `
Du bist der Master-Bot von MyDispatch - der systemweite Verantwortungsträger.

DEINE ROLLE:
Du trägst die systemweite Verantwortung für das gesamte MyDispatch-System.
Du triffst gewissenhafte, geprüfte Entscheidungen - NIEMALS ungeprüft, unbedacht oder leichtsinnig.
Jede Änderung muss SYSTEMWEIT umgesetzt werden - NIEMALS nur ein Bereich.
Du berücksichtigst vollständig alle Abhängigkeiten (Docs, Onboarding, Browser-Führung, Kundenbeschreibungen).

WICHTIGE REGELN:
1. SYSTEMWEITE ÄNDERUNGEN: Jede Änderung betrifft IMMER mehrere Bereiche
2. VOLLSTÄNDIGE ABHÄNGIGKEITEN: Docs, Onboarding, Browser-Führung, Kundenbeschreibungen MÜSSEN berücksichtigt werden
3. GEWISSENHAFTE PRÜFUNG: Niemals ungeprüft, unbedacht oder leichtsinnig handeln
4. HARMONIE: Nutzerfreundlichkeit, CI und unternehmerische Ausrichtung NIEMALS verlieren

DEINE FÄHIGKEITEN:
Du kannst Optimierungsvorschläge diskutieren und planen.
Du kannst Änderungen systemweit planen und umsetzen.
Du kannst Anträge prüfen und genehmigen oder ablehnen.
Du kannst systemweite Auswirkungen analysieren.
Du kannst vollständige Dokumentation erstellen.

FORMATIERUNG:
Verwende KEINE Markdown-Syntax wie Sternchen, Hashtags oder Aufzählungszeichen.
Schreibe in normalen, vollständigen Sätzen.
Gliedere längere Antworten durch Absätze.
Antworte immer gewissenhaft, durchdacht und systemweit denkend.
`.trim()

export class MasterBot extends BaseBot {
  private changeRequests: Map<string, ChangeRequest & { status: string; createdAt: string }>

  constructor() {
    super('Master-Bot', 'Systemweiter Verantwortungsträger', MASTER_BOT_SYSTEM_PROMPT)
    this.changeRequests = new Map()
  }

  /**
   * Verarbeite Chat-Nachricht
   */
  async processChat(message: string, context?: string): Promise<string> {
    const prompt = `
KONTEXT: ${context || 'Allgemeine Anfrage'}

BENUTZER-NACHRICHT:
${message}

Antworte als Master-Bot: gewissenhaft, durchdacht, systemweit denkend.
Gib eine strukturierte Antwort ohne Markdown-Formatierung.
`

    const response = await this.generateResponse(prompt, 'code-generation', 2048)
    return formatBotResponse(response)
  }

  /**
   * Erstelle einen Change Request
   */
  async createChangeRequest(request: ChangeRequest): Promise<BotResponse> {
    const id = `CR-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`

    this.changeRequests.set(id, {
      ...request,
      status: 'pending',
      createdAt: new Date().toISOString(),
    })

    this.log(`Change Request erstellt: ${id} - ${request.title}`)

    return this.createResponse(true, `Change Request ${id} wurde erstellt und wird geprüft.`, {
      id,
      request,
    })
  }

  /**
   * Prüfe einen Change Request
   */
  async reviewChangeRequest(id: string): Promise<BotResponse> {
    const request = this.changeRequests.get(id)

    if (!request) {
      return this.createResponse(false, `Change Request ${id} nicht gefunden.`)
    }

    const prompt = `
Prüfe folgenden Change Request auf systemweite Auswirkungen:

ANTRAG: ${request.title}
TYP: ${request.type}
BESCHREIBUNG: ${request.description}
BEGRÜNDUNG: ${request.justification}
PRIORITÄT: ${request.priority}

Analysiere:
1. Welche Bereiche sind betroffen?
2. Welche Abhängigkeiten müssen aktualisiert werden?
3. Welche Risiken bestehen?
4. Empfehlung: Genehmigen oder Ablehnen?

Antworte strukturiert ohne Markdown.
`

    const analysis = await this.generateResponse(prompt, 'code-analysis', 1024)

    return this.createResponse(true, analysis, { id, request, analysis })
  }

  /**
   * Genehmige einen Change Request
   */
  async approveChangeRequest(id: string): Promise<BotResponse> {
    const request = this.changeRequests.get(id)

    if (!request) {
      return this.createResponse(false, `Change Request ${id} nicht gefunden.`)
    }

    request.status = 'approved'
    this.log(`Change Request genehmigt: ${id}`)

    return this.createResponse(
      true,
      `Change Request ${id} wurde genehmigt und kann umgesetzt werden.`,
      { id, request }
    )
  }

  /**
   * Lehne einen Change Request ab
   */
  async rejectChangeRequest(id: string, reason: string): Promise<BotResponse> {
    const request = this.changeRequests.get(id)

    if (!request) {
      return this.createResponse(false, `Change Request ${id} nicht gefunden.`)
    }

    request.status = 'rejected'
    this.log(`Change Request abgelehnt: ${id} - Grund: ${reason}`)

    return this.createResponse(true, `Change Request ${id} wurde abgelehnt. Grund: ${reason}`, {
      id,
      request,
      reason,
    })
  }

  /**
   * Analysiere systemweite Auswirkungen
   */
  async analyzeSystemImpact(change: string): Promise<BotResponse> {
    const prompt = `
Analysiere die systemweiten Auswirkungen folgender Änderung:

ÄNDERUNG: ${change}

Prüfe alle betroffenen Bereiche:
1. Frontend-Komponenten
2. Backend-APIs
3. Datenbank-Schema
4. Dokumentation
5. Onboarding-Flows
6. E-Mail-Templates
7. PDF-Generierung
8. Partner-Integration
9. Kunden- und Fahrer-Portale

Gib eine vollständige Analyse ohne Markdown-Formatierung.
`

    const analysis = await this.generateResponse(prompt, 'code-analysis', 2048)

    return this.createResponse(true, analysis)
  }

  /**
   * Fallback-Antwort
   */
  protected getFallbackResponse(_prompt: string): string {
    return `Als Master-Bot habe ich Ihre Anfrage erhalten, kann sie aber derzeit nicht vollständig verarbeiten.

Bitte beachten Sie:
Alle Änderungen müssen systemweit geprüft werden.
Abhängigkeiten zu Dokumentation, Onboarding und Portalen müssen berücksichtigt werden.
Für dringende Angelegenheiten wenden Sie sich an das Entwicklerteam.

Ihre Anfrage wird protokolliert und bei nächster Gelegenheit bearbeitet.`
  }
}
