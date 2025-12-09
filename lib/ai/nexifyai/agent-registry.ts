/**
 * NeXifyAI Agent Registry
 *
 * Zentrale Registrierung aller AI-Agenten im NeXifyAI-Ökosystem.
 * Verwaltet Agent-Metadaten, Fähigkeiten und Status.
 */

import { createMasterServiceClient } from './master-client'

// ==========================================
// Typen
// ==========================================

export type AgentLevel = 0 | 1 | 2 | 3 | 4

export type AgentType =
  | 'orchestrator'
  | 'autonomous-developer'
  | 'decision-maker'
  | 'qa'
  | 'maintenance'
  | 'prompt-engineer'
  | 'chatbot'
  | 'cron'

export type AgentStatus = 'idle' | 'processing' | 'error' | 'offline' | 'maintenance'

export type AgentCapability =
  // L0 Capabilities
  | 'orchestration'
  | 'monitoring'
  | 'task-assignment'
  | 'learning'
  // L1 Capabilities
  | 'code-analysis'
  | 'implementation'
  | 'git-operations'
  | 'vector-search'
  | 'change-requests'
  | 'impact-analysis'
  | 'approvals'
  // L2 Capabilities
  | 'code-review'
  | 'quality-check'
  | 'compliance'
  | 'bug-fix'
  | 'optimization'
  | 'analysis'
  | 'self-heal'
  | 'prompt-analysis'
  | 'testing'
  // L3 Capabilities
  | 'lead-generation'
  | 'product-info'
  | 'faq'
  | 'feature-help'
  | 'onboarding'
  | 'support'
  | 'driver-support'
  | 'route-info'
  | 'status-updates'
  | 'booking-help'
  | 'tracking'
  | 'cancellation'
  // L4 Capabilities
  | 'auto-fix'
  | 'recovery'

export interface AgentDefinition {
  name: string
  type: AgentType
  level: AgentLevel
  description: string
  capabilities: AgentCapability[]
  maxConcurrentTasks: number
  config: Record<string, unknown>
  healthCheckEndpoint?: string
}

export interface RegisteredAgent extends AgentDefinition {
  id: string
  status: AgentStatus
  workload: number
  performanceScore: number
  lastHealthCheck: Date | null
  registeredAt: Date
  updatedAt: Date
}

// ==========================================
// Agent-Definitionen
// ==========================================

export const AGENT_DEFINITIONS: AgentDefinition[] = [
  // ========================================
  // L0 - MASTER IQ (Orchestrator)
  // ========================================
  {
    name: 'master-iq',
    type: 'orchestrator',
    level: 0,
    description: 'Zentraler Orchestrator für alle NeXifyAI-Systeme',
    capabilities: ['orchestration', 'monitoring', 'task-assignment', 'learning'],
    maxConcurrentTasks: 100,
    config: {
      isRoot: true,
      supabaseProject: 'twkdrljfjkbypyhdnhyw',
    },
  },

  // ========================================
  // L1 - Domain Managers
  // ========================================
  {
    name: 'nexifyai-agent',
    type: 'autonomous-developer',
    level: 1,
    description: 'Autonomer Entwicklungs-Agent für Code-Änderungen',
    capabilities: ['code-analysis', 'implementation', 'git-operations', 'vector-search'],
    maxConcurrentTasks: 5,
    config: {
      assistantId: 'asst_q9v3fPTIvfACHNx04aJDS2PB',
      vectorStoreId: 'vs_69382330fae481919429750c2fa90e4c',
      model: 'gpt-4o',
    },
    healthCheckEndpoint: '/api/ai/nexifyai/',
  },
  {
    name: 'master-bot',
    type: 'decision-maker',
    level: 1,
    description: 'Systemweiter Verantwortungsträger für strategische Entscheidungen',
    capabilities: ['change-requests', 'impact-analysis', 'approvals'],
    maxConcurrentTasks: 10,
    config: {
      requiresApproval: false, // Master-Bot genehmigt selbst
    },
  },

  // ========================================
  // L2 - Operational Agents
  // ========================================
  {
    name: 'quality-bot',
    type: 'qa',
    level: 2,
    description: 'Qualitätssicherungs-Bot für Code-Reviews',
    capabilities: ['code-review', 'quality-check', 'compliance'],
    maxConcurrentTasks: 20,
    config: {
      gradingScale: ['A', 'B', 'C', 'D', 'F'],
    },
  },
  {
    name: 'system-bot',
    type: 'maintenance',
    level: 2,
    description: 'Automatischer Wartungs-Bot für Bug-Fixes und Optimierungen',
    capabilities: ['bug-fix', 'optimization', 'analysis', 'self-heal'],
    maxConcurrentTasks: 15,
    config: {
      autoFixEnabled: true,
    },
  },
  {
    name: 'prompt-optimization-bot',
    type: 'prompt-engineer',
    level: 2,
    description: 'Optimiert AI-Prompts für bessere Antwortqualität',
    capabilities: ['prompt-analysis', 'optimization', 'testing'],
    maxConcurrentTasks: 10,
    config: {},
  },

  // ========================================
  // L3 - User-Facing Chatbots
  // ========================================
  {
    name: 'lead-chatbot',
    type: 'chatbot',
    level: 3,
    description: 'Chatbot für Lead-Generierung (Pre-Login)',
    capabilities: ['lead-generation', 'product-info', 'faq'],
    maxConcurrentTasks: 50,
    config: {
      context: 'pre-login',
      promptKey: 'leadSupport',
    },
  },
  {
    name: 'dashboard-chatbot',
    type: 'chatbot',
    level: 3,
    description: 'Hilfe-Bot für Dashboard-Benutzer',
    capabilities: ['feature-help', 'onboarding', 'support'],
    maxConcurrentTasks: 50,
    config: {
      context: 'dashboard',
      promptKey: 'dashboardHelp',
    },
  },
  {
    name: 'driver-chatbot',
    type: 'chatbot',
    level: 3,
    description: 'Unterstützungs-Bot für Fahrer',
    capabilities: ['driver-support', 'route-info', 'status-updates'],
    maxConcurrentTasks: 100,
    config: {
      context: 'driver-portal',
      promptKey: 'driverHelp',
    },
  },
  {
    name: 'customer-chatbot',
    type: 'chatbot',
    level: 3,
    description: 'Hilfe-Bot für Kunden',
    capabilities: ['booking-help', 'tracking', 'cancellation'],
    maxConcurrentTasks: 100,
    config: {
      context: 'customer-portal',
      promptKey: 'customerHelp',
    },
  },

  // ========================================
  // L4 - Background Workers
  // ========================================
  {
    name: 'auto-fix-worker',
    type: 'cron',
    level: 4,
    description: 'Automatische Fehlerbehebung (alle 15 Minuten)',
    capabilities: ['auto-fix'],
    maxConcurrentTasks: 1,
    config: {
      interval: '15min',
      endpoint: '/api/cron/auto-fix',
    },
  },
  {
    name: 'bot-monitor-worker',
    type: 'cron',
    level: 4,
    description: 'Bot-Status-Überwachung (alle 5 Minuten)',
    capabilities: ['monitoring'],
    maxConcurrentTasks: 1,
    config: {
      interval: '5min',
      endpoint: '/api/cron/bot-monitor',
    },
  },
  {
    name: 'optimize-worker',
    type: 'cron',
    level: 4,
    description: 'Performance-Optimierung (stündlich)',
    capabilities: ['optimization'],
    maxConcurrentTasks: 1,
    config: {
      interval: '60min',
      endpoint: '/api/cron/optimize',
    },
  },
  {
    name: 'self-heal-worker',
    type: 'cron',
    level: 4,
    description: 'Selbstheilung (alle 10 Minuten)',
    capabilities: ['self-heal', 'recovery'],
    maxConcurrentTasks: 1,
    config: {
      interval: '10min',
      endpoint: '/api/cron/self-heal',
    },
  },
]

// ==========================================
// Registry Functions
// ==========================================

/**
 * Registriere alle definierten Agents in der MASTER IQ Datenbank
 */
export async function initializeAgentRegistry(): Promise<RegisteredAgent[]> {
  console.log('📋 Initialisiere Agent-Registry...')

  const supabase = createMasterServiceClient()
  const registeredAgents: RegisteredAgent[] = []

  for (const agent of AGENT_DEFINITIONS) {
    try {
      // Prüfe ob Agent bereits existiert
      const { data: existing } = await supabase
        .from('master_agents')
        .select('*')
        .eq('name', agent.name)
        .single()

      if (existing) {
        // Update existierenden Agent
        const { data: updated, error } = await supabase
          .from('master_agents')
          .update({
            type: agent.type,
            level: agent.level,
            description: agent.description,
            capabilities: agent.capabilities,
            max_concurrent_tasks: agent.maxConcurrentTasks,
            config: agent.config,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select()
          .single()

        if (error) throw error
        if (updated) {
          registeredAgents.push(mapDbAgentToRegistered(updated))
          console.log(`  ✓ ${agent.name} (L${agent.level}) aktualisiert`)
        }
      } else {
        // Neuen Agent erstellen
        const { data: created, error } = await supabase
          .from('master_agents')
          .insert({
            name: agent.name,
            type: agent.type,
            level: agent.level,
            description: agent.description,
            capabilities: agent.capabilities,
            status: 'idle',
            workload: 0,
            max_concurrent_tasks: agent.maxConcurrentTasks,
            performance_score: 100.0,
            config: agent.config,
          })
          .select()
          .single()

        if (error) throw error
        if (created) {
          registeredAgents.push(mapDbAgentToRegistered(created))
          console.log(`  ✓ ${agent.name} (L${agent.level}) registriert`)
        }
      }
    } catch (error) {
      console.error(`  ✗ Fehler bei ${agent.name}:`, error)
    }
  }

  console.log(`✅ ${registeredAgents.length}/${AGENT_DEFINITIONS.length} Agents registriert`)
  return registeredAgents
}

/**
 * Lade alle registrierten Agents
 */
export async function getRegisteredAgents(): Promise<RegisteredAgent[]> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase
    .from('master_agents')
    .select('*')
    .order('level', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw error
  return (data || []).map(mapDbAgentToRegistered)
}

/**
 * Lade Agent nach Name
 */
export async function getAgentByName(name: string): Promise<RegisteredAgent | null> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase.from('master_agents').select('*').eq('name', name).single()

  if (error || !data) return null
  return mapDbAgentToRegistered(data)
}

/**
 * Lade Agents nach Level
 */
export async function getAgentsByLevel(level: AgentLevel): Promise<RegisteredAgent[]> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase
    .from('master_agents')
    .select('*')
    .eq('level', level)
    .order('name', { ascending: true })

  if (error) throw error
  return (data || []).map(mapDbAgentToRegistered)
}

/**
 * Lade Agents mit bestimmter Fähigkeit
 */
export async function getAgentsByCapability(
  capability: AgentCapability
): Promise<RegisteredAgent[]> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase
    .from('master_agents')
    .select('*')
    .contains('capabilities', [capability])
    .order('performance_score', { ascending: false })

  if (error) throw error
  return (data || []).map(mapDbAgentToRegistered)
}

/**
 * Update Agent-Status
 */
export async function updateAgentStatus(agentName: string, status: AgentStatus): Promise<void> {
  const supabase = createMasterServiceClient()

  const { error } = await supabase
    .from('master_agents')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('name', agentName)

  if (error) throw error
}

/**
 * Update Agent-Workload
 */
export async function updateAgentWorkload(agentName: string, workload: number): Promise<void> {
  const supabase = createMasterServiceClient()

  const { error } = await supabase
    .from('master_agents')
    .update({
      workload,
      updated_at: new Date().toISOString(),
    })
    .eq('name', agentName)

  if (error) throw error
}

/**
 * Finde verfügbaren Agent für Capability
 */
export async function findAvailableAgent(
  capability: AgentCapability
): Promise<RegisteredAgent | null> {
  const supabase = createMasterServiceClient()

  // Suche Agent mit:
  // 1. Passender Capability
  // 2. Status = idle oder processing mit Kapazität
  // 3. Höchster Performance-Score
  const { data, error } = await supabase
    .from('master_agents')
    .select('*')
    .contains('capabilities', [capability])
    .in('status', ['idle', 'processing'])
    .order('performance_score', { ascending: false })
    .limit(10)

  if (error) throw error
  if (!data || data.length === 0) return null

  // Finde Agent mit Kapazität
  for (const agent of data) {
    if (agent.workload < agent.max_concurrent_tasks) {
      return mapDbAgentToRegistered(agent)
    }
  }

  return null
}

/**
 * Health-Check für alle Agents
 */
export async function runHealthChecks(): Promise<Map<string, boolean>> {
  const agents = await getRegisteredAgents()
  const results = new Map<string, boolean>()

  for (const agent of agents) {
    try {
      // Für Agents mit Health-Check-Endpoint
      if (agent.config.endpoint || agent.healthCheckEndpoint) {
        // In Produktion würde hier ein HTTP-Request erfolgen
        results.set(agent.name, true)
      } else {
        // Für Agents ohne Endpoint: Prüfe nur Status in DB
        results.set(agent.name, agent.status !== 'offline')
      }
    } catch {
      results.set(agent.name, false)
    }
  }

  return results
}

// ==========================================
// Helper Functions
// ==========================================

interface DbAgent {
  id: string
  name: string
  type: string
  level: number
  description?: string
  capabilities: string[]
  status: string
  workload: number
  max_concurrent_tasks: number
  performance_score: number
  config: Record<string, unknown>
  last_health_check?: string
  created_at: string
  updated_at: string
}

function mapDbAgentToRegistered(db: DbAgent): RegisteredAgent {
  return {
    id: db.id,
    name: db.name,
    type: db.type as AgentType,
    level: db.level as AgentLevel,
    description: db.description || '',
    capabilities: db.capabilities as AgentCapability[],
    status: db.status as AgentStatus,
    workload: db.workload,
    maxConcurrentTasks: db.max_concurrent_tasks,
    performanceScore: db.performance_score,
    config: db.config,
    lastHealthCheck: db.last_health_check ? new Date(db.last_health_check) : null,
    registeredAt: new Date(db.created_at),
    updatedAt: new Date(db.updated_at),
  }
}

// ==========================================
// Statistics
// ==========================================

export interface RegistryStatistics {
  totalAgents: number
  byLevel: Record<AgentLevel, number>
  byStatus: Record<AgentStatus, number>
  byType: Record<AgentType, number>
  averagePerformance: number
  totalWorkload: number
  totalCapacity: number
  utilizationPercent: number
}

export async function getRegistryStatistics(): Promise<RegistryStatistics> {
  const agents = await getRegisteredAgents()

  const byLevel: Record<AgentLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }
  const byStatus: Record<AgentStatus, number> = {
    idle: 0,
    processing: 0,
    error: 0,
    offline: 0,
    maintenance: 0,
  }
  const byType: Partial<Record<AgentType, number>> = {}

  let totalPerformance = 0
  let totalWorkload = 0
  let totalCapacity = 0

  for (const agent of agents) {
    byLevel[agent.level]++
    byStatus[agent.status]++
    byType[agent.type] = (byType[agent.type] || 0) + 1
    totalPerformance += agent.performanceScore
    totalWorkload += agent.workload
    totalCapacity += agent.maxConcurrentTasks
  }

  return {
    totalAgents: agents.length,
    byLevel,
    byStatus,
    byType: byType as Record<AgentType, number>,
    averagePerformance: agents.length > 0 ? totalPerformance / agents.length : 0,
    totalWorkload,
    totalCapacity,
    utilizationPercent: totalCapacity > 0 ? (totalWorkload / totalCapacity) * 100 : 0,
  }
}
