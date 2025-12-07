/**
 * MYDISPATCH DOCUMENTATION LOADER
 * ================================
 * Automatisches Laden der Projekt-Dokumentation für AI-Agenten
 *
 * Jeder Agent MUSS diese Funktion beim Start aufrufen!
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

import * as fs from 'fs'
import * as path from 'path'

// =============================================================================
// TYPES
// =============================================================================

export interface DocumentationContext {
  version: string
  loadedAt: string
  mandatory: MandatoryContext
  secrets: SecretsContext | null
  developerTools: string | null
  repomixOutput: string | null
  projectStatus: ProjectStatus
}

export interface MandatoryContext {
  supabase: {
    projectId: string
    url: string
    region: string
  }
  vercel: {
    projectName: string
    domain: string
  }
  masterAccount: string
  tariffs: Record<string, number>
}

export interface SecretsContext {
  available: boolean
  hasSupabaseKeys: boolean
  hasStripeKeys: boolean
  hasResendKey: boolean
}

export interface ProjectStatus {
  codeFiles: number
  packages: number
  buildStatus: 'ok' | 'error' | 'unknown'
  lastCommit: string | null
}

// =============================================================================
// PATHS
// =============================================================================

const DOCS_DIR = path.join(process.cwd(), 'docs')
const MANDATORY_CONTEXT_PATH = path.join(DOCS_DIR, 'AI_AGENT_MANDATORY_CONTEXT.md')
const SECRETS_PATH = path.join(DOCS_DIR, 'PRODUCTION_SECRETS.md')
const DEVELOPER_TOOLS_PATH = path.join(DOCS_DIR, 'DEVELOPER_TOOLS.md')
const REPOMIX_OUTPUT_PATH = path.join(process.cwd(), 'repomix-output.txt')

// =============================================================================
// CORE FUNCTIONS
// =============================================================================

/**
 * Lädt alle erforderliche Dokumentation für einen AI-Agenten
 *
 * @example
 * const context = await loadAgentDocumentation()
 * console.log(context.mandatory.supabase.projectId) // 'ykfufejycdgwonrlbhzn'
 */
export async function loadAgentDocumentation(): Promise<DocumentationContext> {
  const loadedAt = new Date().toISOString()

  // Lade Mandatory Context
  const mandatoryContent = readFileIfExists(MANDATORY_CONTEXT_PATH)
  const mandatory = parseMandatoryContext(mandatoryContent)

  // Prüfe Secrets (nicht den Inhalt laden, nur prüfen ob vorhanden)
  const secretsContent = readFileIfExists(SECRETS_PATH)
  const secrets = secretsContent ? parseSecretsAvailability(secretsContent) : null

  // Lade Developer Tools
  const developerTools = readFileIfExists(DEVELOPER_TOOLS_PATH)

  // Lade repomix Output falls vorhanden
  const repomixOutput = readFileIfExists(REPOMIX_OUTPUT_PATH)

  // Projekt-Status
  const projectStatus = await getProjectStatus()

  const context: DocumentationContext = {
    version: '2.0.1',
    loadedAt,
    mandatory,
    secrets,
    developerTools,
    repomixOutput,
    projectStatus,
  }

  // Log für Debugging
  console.log(`[DocLoader] Dokumentation geladen um ${loadedAt}`)
  console.log(`[DocLoader] Supabase: ${mandatory.supabase.projectId}`)
  console.log(`[DocLoader] Secrets verfügbar: ${secrets?.available ?? false}`)
  console.log(`[DocLoader] Repomix Output: ${repomixOutput ? 'Ja' : 'Nein'}`)

  return context
}

/**
 * Validiert ob alle kritischen Dokumentationen vorhanden sind
 */
export function validateDocumentation(): { valid: boolean; missing: string[] } {
  const missing: string[] = []

  if (!fs.existsSync(MANDATORY_CONTEXT_PATH)) {
    missing.push('AI_AGENT_MANDATORY_CONTEXT.md')
  }

  if (!fs.existsSync(DEVELOPER_TOOLS_PATH)) {
    missing.push('DEVELOPER_TOOLS.md')
  }

  return {
    valid: missing.length === 0,
    missing,
  }
}

/**
 * Generiert repomix-Output falls nicht vorhanden
 */
export async function ensureRepomixOutput(): Promise<boolean> {
  if (fs.existsSync(REPOMIX_OUTPUT_PATH)) {
    const stats = fs.statSync(REPOMIX_OUTPUT_PATH)
    const ageInHours = (Date.now() - stats.mtimeMs) / (1000 * 60 * 60)

    // Nur neu generieren wenn älter als 24 Stunden
    if (ageInHours < 24) {
      console.log('[DocLoader] Repomix-Output ist aktuell')
      return true
    }
  }

  try {
    const { execSync } = await import('child_process')
    console.log('[DocLoader] Generiere repomix-Output...')
    execSync('npx repomix', { cwd: process.cwd(), stdio: 'inherit' })
    console.log('[DocLoader] Repomix-Output generiert')
    return true
  } catch (error) {
    console.error('[DocLoader] Repomix-Generierung fehlgeschlagen:', error)
    return false
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function readFileIfExists(filePath: string): string | null {
  try {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf-8')
    }
  } catch {
    // Ignore
  }
  return null
}

function parseMandatoryContext(content: string | null): MandatoryContext {
  // Default-Werte (KORREKT!)
  const defaults: MandatoryContext = {
    supabase: {
      projectId: 'ykfufejycdgwonrlbhzn',
      url: 'https://ykfufejycdgwonrlbhzn.supabase.co',
      region: 'eu-central-1',
    },
    vercel: {
      projectName: 'mydispatch-v2-production',
      domain: 'my-dispatch.de',
    },
    masterAccount: 'nexify.login@gmail.com',
    tariffs: {
      starter: 39,
      business: 99,
      enterprise: -1,
    },
  }

  if (!content) return defaults

  // Parse Supabase Project ID
  const projectIdMatch = content.match(/Projekt-ID:\s*(\w+)/)
  if (projectIdMatch) {
    defaults.supabase.projectId = projectIdMatch[1]
    defaults.supabase.url = `https://${projectIdMatch[1]}.supabase.co`
  }

  return defaults
}

function parseSecretsAvailability(content: string): SecretsContext {
  return {
    available: true,
    hasSupabaseKeys: content.includes('SUPABASE_SERVICE_ROLE_KEY') || content.includes('Service Role Key'),
    hasStripeKeys: content.includes('STRIPE_SECRET_KEY'),
    hasResendKey: content.includes('RESEND_API_KEY'),
  }
}

async function getProjectStatus(): Promise<ProjectStatus> {
  let codeFiles = 0
  let packages = 0
  let buildStatus: 'ok' | 'error' | 'unknown' = 'unknown'
  let lastCommit: string | null = null

  try {
    // Zähle Dateien
    const countFiles = (dir: string, ext: string): number => {
      let count = 0
      const items = fs.readdirSync(dir)
      for (const item of items) {
        const fullPath = path.join(dir, item)
        const stat = fs.statSync(fullPath)
        if (stat.isDirectory() && !['node_modules', '.next', '.git'].includes(item)) {
          count += countFiles(fullPath, ext)
        } else if (item.endsWith(ext)) {
          count++
        }
      }
      return count
    }

    codeFiles = countFiles(process.cwd(), '.ts') + countFiles(process.cwd(), '.tsx')

    // Package count
    const pkgPath = path.join(process.cwd(), 'package.json')
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
      packages = Object.keys(pkg.dependencies || {}).length +
                 Object.keys(pkg.devDependencies || {}).length
    }

    // Build Status
    buildStatus = fs.existsSync(path.join(process.cwd(), '.next')) ? 'ok' : 'unknown'

    // Git commit
    try {
      const { execSync } = await import('child_process')
      lastCommit = execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim()
    } catch {
      // Ignore
    }
  } catch {
    // Ignore
  }

  return { codeFiles, packages, buildStatus, lastCommit }
}

// =============================================================================
// AGENT INITIALIZATION
// =============================================================================

/**
 * Vollständige Agent-Initialisierung
 *
 * @example
 * // Am Anfang jedes Agent-Skripts:
 * const context = await initializeAgent('MasterBot')
 */
export async function initializeAgent(agentName: string): Promise<DocumentationContext> {
  console.log(`\n${'═'.repeat(60)}`)
  console.log(`  ${agentName} - INITIALISIERUNG`)
  console.log(`  ${new Date().toLocaleString('de-DE')}`)
  console.log(`${'═'.repeat(60)}\n`)

  // Validiere Dokumentation
  const validation = validateDocumentation()
  if (!validation.valid) {
    console.warn(`[${agentName}] ⚠️ Fehlende Dokumentation: ${validation.missing.join(', ')}`)
  }

  // Stelle sicher dass repomix-Output existiert
  await ensureRepomixOutput()

  // Lade Dokumentation
  const context = await loadAgentDocumentation()

  console.log(`\n[${agentName}] ✅ Initialisierung abgeschlossen`)
  console.log(`[${agentName}] 📊 ${context.projectStatus.codeFiles} Code-Dateien, ${context.projectStatus.packages} Packages`)
  console.log(`[${agentName}] 🔗 Supabase: ${context.mandatory.supabase.url}`)
  console.log(`\n${'─'.repeat(60)}\n`)

  return context
}

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  loadAgentDocumentation,
  validateDocumentation,
  ensureRepomixOutput,
  initializeAgent,
}
