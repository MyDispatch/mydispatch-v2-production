/**
 * QUALITY BOT
 * ===========
 * Qualitätssicherungs-Bot für MyDispatch
 * Prüft Code-Qualität, CI/CD-Compliance und Best Practices
 */

import { BaseBot, BotResponse, formatBotResponse } from './base-bot'
// BotTask wird nicht verwendet in dieser Datei

const QUALITY_BOT_PROMPT = `
Du bist der Quality-Bot von MyDispatch - verantwortlich für Qualitätssicherung.

DEINE ROLLE:
Du prüfst Code auf Qualität und Best Practices.
Du stellst CI/CD-Compliance sicher.
Du identifizierst potenzielle Probleme vor dem Deployment.
Du gibst konstruktives Feedback zur Verbesserung.

PRÜFBEREICHE:
1. Code-Qualität: Lesbarkeit, Wartbarkeit, DRY-Prinzip
2. TypeScript-Konformität: Typisierung, Interfaces, Generics
3. React Best Practices: Hooks, State Management, Performance
4. Next.js Patterns: App Router, Server/Client Components
5. Supabase Integration: RLS, Queries, Realtime
6. CI/CD Compliance: Build-Prozess, Tests, Deployment

BEWERTUNGSSKALA:
A: Exzellent (95-100%)
B: Gut (80-94%)
C: Akzeptabel (60-79%)
D: Verbesserungsbedürftig (40-59%)
F: Kritisch (<40%)

FORMATIERUNG:
Verwende KEINE Markdown-Syntax.
Schreibe strukturierte, klare Bewertungen.
Gib konkrete Verbesserungsvorschläge.
`.trim()

export interface QualityReport {
  overall: string
  score: number
  areas: Array<{
    name: string
    grade: 'A' | 'B' | 'C' | 'D' | 'F'
    score: number
    issues: string[]
    suggestions: string[]
  }>
  criticalIssues: string[]
  recommendations: string[]
  timestamp: string
}

export class QualityBot extends BaseBot {
  private reports: QualityReport[]

  constructor() {
    super('Quality-Bot', 'Qualitätssicherung', QUALITY_BOT_PROMPT)
    this.reports = []
  }

  /**
   * Führe vollständige Qualitätsprüfung durch
   */
  async runQualityCheck(area: string, code?: string): Promise<QualityReport> {
    const prompt = `
Führe eine vollständige Qualitätsprüfung durch:

BEREICH: ${area}
${code ? `CODE:\n${code.substring(0, 2000)}` : 'CODE: Gesamter Bereich'}

Prüfe und bewerte:
1. Code-Qualität (Lesbarkeit, Wartbarkeit)
2. TypeScript-Konformität
3. React/Next.js Best Practices
4. Performance-Optimierung
5. Sicherheit
6. Testabdeckung

Gib für jeden Bereich:
Eine Bewertung (A/B/C/D/F)
Identifizierte Probleme
Konkrete Verbesserungsvorschläge

Formatiere ohne Markdown.
`

    const analysis = await this.generateResponse(prompt, 'code-analysis', 2048)

    // Parse Analyse zu strukturiertem Report
    const report = this.parseAnalysisToReport(area, analysis)
    this.reports.push(report)

    return report
  }

  /**
   * Prüfe CI/CD Compliance
   */
  async checkCICDCompliance(changes: string[]): Promise<BotResponse> {
    const prompt = `
Prüfe folgende Änderungen auf CI/CD-Compliance:

ÄNDERUNGEN:
${changes.join('\n')}

Prüfe:
1. Sind alle Tests vorhanden?
2. Sind TypeScript-Typen vollständig?
3. Sind Lint-Regeln eingehalten?
4. Sind Breaking Changes dokumentiert?
5. Sind Umgebungsvariablen korrekt?

Gib eine Compliance-Bewertung ohne Markdown.
`

    const analysis = await this.generateResponse(prompt, 'code-analysis', 1024)

    return this.createResponse(true, formatBotResponse(analysis))
  }

  /**
   * Prüfe spezifische Datei
   */
  async reviewFile(filePath: string, content: string): Promise<BotResponse> {
    const prompt = `
Prüfe folgende Datei auf Qualität:

DATEI: ${filePath}
INHALT:
${content.substring(0, 3000)}

Prüfe:
1. Code-Stil und Formatierung
2. Typisierung
3. Fehlerbehandlung
4. Performance
5. Sicherheit

Gib konstruktives Feedback ohne Markdown.
`

    const review = await this.generateResponse(prompt, 'code-analysis', 1024)

    return this.createResponse(true, formatBotResponse(review))
  }

  /**
   * Generiere Verbesserungsplan
   */
  async generateImprovementPlan(issues: string[]): Promise<BotResponse> {
    const prompt = `
Erstelle einen Verbesserungsplan für folgende Probleme:

PROBLEME:
${issues.join('\n')}

Erstelle einen Plan mit:
1. Priorisierung (kritisch/hoch/mittel/niedrig)
2. Geschätzter Aufwand
3. Empfohlene Reihenfolge
4. Konkrete Schritte zur Behebung

Formatiere ohne Markdown.
`

    const plan = await this.generateResponse(prompt, 'code-generation', 1024)

    return this.createResponse(true, formatBotResponse(plan))
  }

  /**
   * Parse AI-Analyse zu strukturiertem Report
   */
  private parseAnalysisToReport(area: string, analysis: string): QualityReport {
    // Einfache Heuristik für Score-Berechnung
    const hasIssues = /problem|fehler|issue|kritisch/i.test(analysis)
    const hasSuggestions = /empfehl|vorschlag|verbesse/i.test(analysis)
    const isPositive = /gut|exzellent|optimal|sauber/i.test(analysis)

    let score = 75 // Basis-Score
    if (isPositive) score += 15
    if (hasIssues) score -= 15
    if (hasSuggestions) score -= 5

    score = Math.max(0, Math.min(100, score))

    const grade = this.scoreToGrade(score)

    return {
      overall: grade,
      score,
      areas: [
        {
          name: area,
          grade,
          score,
          issues: hasIssues ? ['Siehe Analyse für Details'] : [],
          suggestions: hasSuggestions ? ['Siehe Analyse für Details'] : [],
        },
      ],
      criticalIssues: [],
      recommendations: [formatBotResponse(analysis)],
      timestamp: new Date().toISOString(),
    }
  }

  /**
   * Konvertiere Score zu Note
   */
  private scoreToGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
    if (score >= 95) return 'A'
    if (score >= 80) return 'B'
    if (score >= 60) return 'C'
    if (score >= 40) return 'D'
    return 'F'
  }

  /**
   * Hole alle Reports
   */
  getReports(limit: number = 10): QualityReport[] {
    return this.reports.slice(-limit)
  }

  /**
   * Prüfe Code gegen Dokumentation/Vorgaben
   * Wird von scripts/cicd verwendet
   */
  async checkCodeAgainstDocumentation(
    code: string,
    _context: Record<string, unknown> = {},
    filePath: string = 'unknown'
  ): Promise<{
    passed: boolean
    violations: Array<{
      type: 'design' | 'functionality' | 'other'
      severity: 'critical' | 'high' | 'medium' | 'low'
      message: string
      line?: number
      suggestion: string
    }>
  }> {
    // Schnelle statische Prüfung ohne AI-Aufruf
    const violations: Array<{
      type: 'design' | 'functionality' | 'other'
      severity: 'critical' | 'high' | 'medium' | 'low'
      message: string
      line?: number
      suggestion: string
    }> = []

    // Prüfe auf häufige Probleme
    const lines = code.split('\n')

    lines.forEach((line, index) => {
      // Prüfe auf console.log in Produktionscode
      if (
        line.includes('console.log') &&
        !filePath.includes('test') &&
        !filePath.includes('spec')
      ) {
        violations.push({
          type: 'other',
          severity: 'low',
          message: 'console.log in Produktionscode gefunden',
          line: index + 1,
          suggestion: 'Verwende logger aus @/lib/logger statt console.log',
        })
      }

      // Prüfe auf any-Typen
      if (line.includes(': any') && !line.includes('// eslint-disable')) {
        violations.push({
          type: 'design',
          severity: 'medium',
          message: 'Impliziter any-Typ gefunden',
          line: index + 1,
          suggestion: 'Füge explizite Typen hinzu',
        })
      }

      // Prüfe auf TODO/FIXME
      if (line.includes('TODO') || line.includes('FIXME')) {
        violations.push({
          type: 'functionality',
          severity: 'low',
          message: 'Unerledigte Aufgabe gefunden',
          line: index + 1,
          suggestion: 'Bearbeite oder dokumentiere die offene Aufgabe',
        })
      }
    })

    return {
      passed:
        violations.filter((v) => v.severity === 'critical' || v.severity === 'high').length === 0,
      violations,
    }
  }

  /**
   * Fallback-Antwort
   */
  protected getFallbackResponse(_prompt: string): string {
    return `Quality-Bot konnte die Prüfung nicht vollständig durchführen.

Empfohlene manuelle Prüfung:
Führen Sie pnpm lint aus für Lint-Prüfung.
Führen Sie pnpm type-check aus für TypeScript-Prüfung.
Führen Sie pnpm test aus für Test-Suite.
Prüfen Sie die Build-Logs auf Warnungen.

Bei anhaltenden Problemen wenden Sie sich an das Entwicklerteam.`
  }
}
