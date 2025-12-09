/**
 * NeXifyAI Master IQ - Orchestrator
 *
 * Der zentrale Orchestrator für alle AI-Agenten und Systeme.
 *
 * PRINZIPIEN:
 * 1. Überwacht und steuert alle NeXifyAI-Agenten
 * 2. Verteilt Aufträge intelligent basierend auf Fähigkeiten
 * 3. Lernt aus Erfahrungen und verbessert sich kontinuierlich
 * 4. Dokumentiert und strukturiert alle Aktionen (KEINE direkte Ausführung)
 *
 * WORKFLOW:
 * 1. IST-Analyse → 2. Datensammlung → 3. Reflexion →
 * 4. Abhängigkeiten → 5. Planung → 6. Dokumentation
 */

import {
  createMasterServiceClient,
  MasterTasks,
  MasterAgents,
  MasterMetrics,
  type MasterTask,
  type MasterAgent,
} from './master-client'

// ==========================================
// Typen
// ==========================================

export type WorkflowPhase =
  | 'ist_analysis'
  | 'data_collection'
  | 'reflection'
  | 'dependencies'
  | 'planning'
  | 'documentation'

export interface OrchestratorState {
  isActive: boolean
  currentPhase: WorkflowPhase
  activeTasks: MasterTask[]
  availableAgents: MasterAgent[]
  pendingQueue: MasterTask[]
  lastMetricsUpdate: Date | null
  errors: string[]
}

export interface TaskAssignment {
  taskId: string
  agentId: string
  reason: string
  estimatedDuration: number // in Sekunden
  dependencies: string[]
}

export interface OrchestrationPlan {
  id: string
  createdAt: Date
  phases: {
    phase: WorkflowPhase
    tasks: TaskAssignment[]
    estimatedDuration: number
  }[]
  totalEstimatedDuration: number
  requiredAgents: string[]
}

// ==========================================
// State
// ==========================================

let orchestratorState: OrchestratorState = {
  isActive: false,
  currentPhase: 'ist_analysis',
  activeTasks: [],
  availableAgents: [],
  pendingQueue: [],
  lastMetricsUpdate: null,
  errors: [],
}

// ==========================================
// Core Functions
// ==========================================

/**
 * Master IQ initialisieren
 */
export async function initializeMasterIQ(): Promise<OrchestratorState> {
  console.log('🧠 NeXifyAI Master IQ initialisiert...')

  try {
    // System-Status laden
    const [agents, pendingTasks, activeTasks] = await Promise.all([
      MasterAgents.list(),
      MasterTasks.list({ status: 'pending', limit: 50 }),
      MasterTasks.list({ status: 'in_progress', limit: 20 }),
    ])

    orchestratorState = {
      isActive: true,
      currentPhase: 'ist_analysis',
      activeTasks: activeTasks,
      availableAgents: agents.filter((a) => a.status === 'idle'),
      pendingQueue: pendingTasks,
      lastMetricsUpdate: new Date(),
      errors: [],
    }

    // Initiale Metriken erfassen
    await collectAndStoreMetrics()

    console.log(
      `✅ Master IQ aktiv. ${agents.length} Agents, ${pendingTasks.length} pending Tasks.`
    )

    return orchestratorState
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unbekannter Fehler'
    orchestratorState.errors.push(errorMsg)
    console.error('❌ Master IQ Initialisierung fehlgeschlagen:', errorMsg)
    throw error
  }
}

/**
 * Haupt-Orchestrierungsloop
 */
export async function runOrchestrationCycle(): Promise<void> {
  if (!orchestratorState.isActive) {
    await initializeMasterIQ()
  }

  console.log('\n📋 Orchestrierungszyklus gestartet...')

  // Phase 1: IST-Analyse
  await executePhase('ist_analysis', async () => {
    await refreshSystemState()
    return `${orchestratorState.pendingQueue.length} Tasks in Queue, ${orchestratorState.availableAgents.length} Agents verfügbar`
  })

  // Phase 2: Datensammlung
  await executePhase('data_collection', async () => {
    await collectAndStoreMetrics()
    return 'Metriken erfasst'
  })

  // Phase 3: Reflexion
  await executePhase('reflection', async () => {
    const insights = analyzeCurrentState()
    return insights.join('; ')
  })

  // Phase 4: Abhängigkeiten prüfen
  await executePhase('dependencies', async () => {
    const deps = await checkDependencies()
    return `${deps.resolved} gelöst, ${deps.blocking} blockierend`
  })

  // Phase 5: Planung
  await executePhase('planning', async () => {
    const plan = await createOrchestrationPlan()
    return `${plan.phases.length} Phasen geplant`
  })

  // Phase 6: Dokumentation
  await executePhase('documentation', async () => {
    await documentCycleResults()
    return 'Zyklus dokumentiert'
  })

  console.log('✅ Orchestrierungszyklus abgeschlossen\n')
}

/**
 * Phase ausführen mit Logging
 */
async function executePhase(phase: WorkflowPhase, action: () => Promise<string>): Promise<void> {
  orchestratorState.currentPhase = phase
  const phaseNames: Record<WorkflowPhase, string> = {
    ist_analysis: '🔍 IST-Analyse',
    data_collection: '📊 Datensammlung',
    reflection: '🤔 Reflexion',
    dependencies: '🔗 Abhängigkeiten',
    planning: '📝 Planung',
    documentation: '📄 Dokumentation',
  }

  console.log(`  ${phaseNames[phase]}...`)

  try {
    const result = await action()
    console.log(`    → ${result}`)
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unbekannter Fehler'
    orchestratorState.errors.push(`${phase}: ${errorMsg}`)
    console.error(`    ❌ Fehler: ${errorMsg}`)
  }
}

/**
 * System-Status aktualisieren
 */
async function refreshSystemState(): Promise<void> {
  const [agents, pendingTasks, activeTasks] = await Promise.all([
    MasterAgents.list(),
    MasterTasks.list({ status: 'pending', limit: 50 }),
    MasterTasks.list({ status: 'in_progress', limit: 20 }),
  ])

  orchestratorState.availableAgents = agents.filter((a) => a.status === 'idle')
  orchestratorState.pendingQueue = pendingTasks
  orchestratorState.activeTasks = activeTasks
}

/**
 * Metriken sammeln und speichern
 */
async function collectAndStoreMetrics(): Promise<void> {
  const metrics = {
    active_tasks: orchestratorState.activeTasks.length,
    pending_queue: orchestratorState.pendingQueue.length,
    active_agents: orchestratorState.availableAgents.length,
    success_rate_24h: 0, // TODO: Berechnen
    avg_response_time: 0,
    error_count_24h: orchestratorState.errors.length,
  }

  await MasterMetrics.record(metrics)
  orchestratorState.lastMetricsUpdate = new Date()
}

/**
 * Aktuellen Zustand analysieren
 */
function analyzeCurrentState(): string[] {
  const insights: string[] = []

  // Queue-Analyse
  if (orchestratorState.pendingQueue.length > 10) {
    insights.push(`⚠️ Hohe Queue-Last: ${orchestratorState.pendingQueue.length} Tasks warten`)
  }

  // Agent-Verfügbarkeit
  if (orchestratorState.availableAgents.length === 0) {
    insights.push('⚠️ Keine Agents verfügbar')
  }

  // Kritische Tasks
  const criticalTasks = orchestratorState.pendingQueue.filter((t) => t.priority === 'critical')
  if (criticalTasks.length > 0) {
    insights.push(`🚨 ${criticalTasks.length} kritische Tasks in Queue`)
  }

  // Fehler
  if (orchestratorState.errors.length > 0) {
    insights.push(`❌ ${orchestratorState.errors.length} Fehler aufgetreten`)
  }

  if (insights.length === 0) {
    insights.push('✅ System läuft normal')
  }

  return insights
}

/**
 * Abhängigkeiten prüfen
 */
async function checkDependencies(): Promise<{ resolved: number; blocking: number }> {
  let resolved = 0
  let blocking = 0

  for (const task of orchestratorState.pendingQueue) {
    if (task.parent_task_id) {
      const parentTask = orchestratorState.activeTasks.find((t) => t.id === task.parent_task_id)
      if (parentTask && parentTask.status !== 'completed') {
        blocking++
      } else {
        resolved++
      }
    }
  }

  return { resolved, blocking }
}

/**
 * Orchestrierungsplan erstellen
 */
async function createOrchestrationPlan(): Promise<OrchestrationPlan> {
  const assignments: TaskAssignment[] = []

  // Tasks nach Priorität sortieren
  const sortedTasks = [...orchestratorState.pendingQueue].sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  // Verfügbare Agents zuweisen
  for (const task of sortedTasks.slice(0, orchestratorState.availableAgents.length)) {
    const agent = findBestAgent(task)
    if (agent) {
      assignments.push({
        taskId: task.id,
        agentId: agent.id,
        reason: `Agent ${agent.name} hat passende Fähigkeiten`,
        estimatedDuration: 300, // 5 Minuten default
        dependencies: [],
      })
    }
  }

  const plan: OrchestrationPlan = {
    id: `plan_${Date.now().toString(36)}`,
    createdAt: new Date(),
    phases: [
      {
        phase: 'planning',
        tasks: assignments,
        estimatedDuration: assignments.length * 300,
      },
    ],
    totalEstimatedDuration: assignments.length * 300,
    requiredAgents: assignments.map((a) => a.agentId),
  }

  return plan
}

/**
 * Besten Agent für Task finden
 */
function findBestAgent(task: MasterTask): MasterAgent | null {
  // Nach Kategorie-Spezialisierung suchen
  const specialists = orchestratorState.availableAgents.filter((agent) =>
    agent.capabilities.includes(task.category)
  )

  if (specialists.length > 0) {
    // Nach Erfolgsrate sortieren
    return specialists.sort((a, b) => b.metrics.success_rate - a.metrics.success_rate)[0]
  }

  // Fallback: Generalist nehmen
  return orchestratorState.availableAgents[0] || null
}

/**
 * Zyklus-Ergebnisse dokumentieren
 */
async function documentCycleResults(): Promise<void> {
  const client = createMasterServiceClient()

  await client.from('event_log').insert({
    event_type: 'orchestration_cycle',
    severity: orchestratorState.errors.length > 0 ? 'warning' : 'info',
    source: 'orchestrator',
    message: 'Orchestrierungszyklus abgeschlossen',
    details: {
      phase: orchestratorState.currentPhase,
      pending_tasks: orchestratorState.pendingQueue.length,
      active_tasks: orchestratorState.activeTasks.length,
      available_agents: orchestratorState.availableAgents.length,
      errors: orchestratorState.errors,
    },
  })

  // Fehler-Array leeren
  orchestratorState.errors = []
}

// ==========================================
// Task Management
// ==========================================

/**
 * Neuen Task erstellen und einplanen
 */
export async function createMasterTask(
  title: string,
  description: string,
  options?: {
    priority?: MasterTask['priority']
    category?: string
    metadata?: Record<string, unknown>
  }
): Promise<MasterTask> {
  const task = await MasterTasks.create({
    title,
    description,
    status: 'pending',
    priority: options?.priority || 'medium',
    category: options?.category || 'general',
    metadata: options?.metadata,
  })

  // Queue aktualisieren
  orchestratorState.pendingQueue.unshift(task)

  console.log(`📋 Neuer Task erstellt: ${title} [${task.priority}]`)

  return task
}

/**
 * Task einem Agent zuweisen
 */
export async function assignTask(taskId: string, agentId: string): Promise<boolean> {
  try {
    await MasterTasks.assign(taskId, agentId)

    // State aktualisieren
    const taskIndex = orchestratorState.pendingQueue.findIndex((t) => t.id === taskId)
    if (taskIndex >= 0) {
      const task = orchestratorState.pendingQueue.splice(taskIndex, 1)[0]
      task.status = 'assigned'
      task.assigned_agent = agentId
      orchestratorState.activeTasks.push(task)
    }

    // Agent auf busy setzen
    const agentIndex = orchestratorState.availableAgents.findIndex((a) => a.id === agentId)
    if (agentIndex >= 0) {
      orchestratorState.availableAgents.splice(agentIndex, 1)
    }

    console.log(`✅ Task ${taskId} an Agent ${agentId} zugewiesen`)
    return true
  } catch (error) {
    console.error(`❌ Task-Zuweisung fehlgeschlagen:`, error)
    return false
  }
}

// ==========================================
// Exports
// ==========================================

export function getOrchestratorState(): OrchestratorState {
  return { ...orchestratorState }
}

export function isOrchestratorActive(): boolean {
  return orchestratorState.isActive
}

export async function stopOrchestrator(): Promise<void> {
  orchestratorState.isActive = false
  console.log('🛑 Master IQ Orchestrator gestoppt')
}

export default {
  initializeMasterIQ,
  runOrchestrationCycle,
  createMasterTask,
  assignTask,
  getOrchestratorState,
  isOrchestratorActive,
  stopOrchestrator,
}
