/**
 * NeXifyAI Task Pipeline
 *
 * Vollständige Task-Verarbeitungs-Pipeline für das NeXifyAI-Ökosystem.
 * Implementiert die 7-Phasen-Architektur: INTAKE → ANALYZE → CLASSIFY → ASSIGN → EXECUTE → MONITOR → LEARN
 */

import { createMasterServiceClient } from './master-client'
import {
  findAvailableAgent,
  updateAgentStatus,
  updateAgentWorkload,
  type AgentCapability,
  type RegisteredAgent,
} from './agent-registry'

// ==========================================
// Typen
// ==========================================

export type TaskCategory =
  | 'development'
  | 'bugfix'
  | 'documentation'
  | 'refactoring'
  | 'security'
  | 'performance'
  | 'feature'
  | 'maintenance'
  | 'research'
  | 'chat'
  | 'monitoring'

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

export type TaskStatus =
  | 'pending'
  | 'validating'
  | 'analyzing'
  | 'classifying'
  | 'assigning'
  | 'queued'
  | 'in_progress'
  | 'monitoring'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'timeout'

export type PipelinePhase =
  | 'intake'
  | 'analyze'
  | 'classify'
  | 'assign'
  | 'execute'
  | 'monitor'
  | 'learn'

export interface TaskInput {
  title: string
  description: string
  category?: TaskCategory
  priority?: TaskPriority
  source: 'user' | 'api' | 'cron' | 'system' | 'agent'
  sourceId?: string
  context?: Record<string, unknown>
  metadata?: Record<string, unknown>
}

export interface PipelineTask {
  id: string
  title: string
  description: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  currentPhase: PipelinePhase
  source: string
  sourceId?: string
  assignedAgentId?: string
  assignedAgentName?: string
  workflowId?: string
  parentTaskId?: string
  context: Record<string, unknown>
  metadata: Record<string, unknown>
  result?: TaskResult
  startedAt?: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
  phaseHistory: PhaseHistoryEntry[]
  errors: string[]
}

export interface TaskResult {
  success: boolean
  summary: string
  data?: unknown
  metrics?: {
    durationMs: number
    tokensUsed?: number
    filesModified?: number
  }
}

export interface PhaseHistoryEntry {
  phase: PipelinePhase
  status: 'started' | 'completed' | 'failed' | 'skipped'
  timestamp: Date
  durationMs?: number
  details?: string
}

// ==========================================
// Category → Capability Mapping
// ==========================================

const CATEGORY_CAPABILITY_MAP: Record<TaskCategory, AgentCapability[]> = {
  development: ['implementation', 'code-analysis'],
  bugfix: ['bug-fix', 'self-heal'],
  documentation: ['implementation', 'analysis'],
  refactoring: ['optimization', 'code-analysis'],
  security: ['compliance', 'code-review'],
  performance: ['optimization', 'analysis'],
  feature: ['implementation', 'code-analysis'],
  maintenance: ['self-heal', 'auto-fix'],
  research: ['analysis', 'vector-search'],
  chat: ['support', 'faq', 'feature-help'],
  monitoring: ['monitoring', 'analysis'],
}

// ==========================================
// Pipeline Class
// ==========================================

export class TaskPipeline {
  private supabase = createMasterServiceClient()

  // ========================================
  // Phase 1: INTAKE
  // ========================================

  async intake(input: TaskInput): Promise<PipelineTask> {
    console.log(`📥 INTAKE: ${input.title}`)

    // Validierung
    if (!input.title || input.title.trim().length === 0) {
      throw new Error('Task-Titel ist erforderlich')
    }

    if (!input.description || input.description.trim().length === 0) {
      throw new Error('Task-Beschreibung ist erforderlich')
    }

    // Task in DB erstellen
    const { data, error } = await this.supabase
      .from('master_tasks')
      .insert({
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category || 'development',
        priority: input.priority || 'medium',
        status: 'validating',
        source: input.source,
        source_id: input.sourceId,
        context: input.context || {},
        metadata: {
          ...input.metadata,
          pipeline_version: '1.0.0',
        },
      })
      .select()
      .single()

    if (error) throw error

    const task = this.mapDbTaskToPipeline(data)

    // Phase-History starten
    await this.recordPhaseHistory(task.id, 'intake', 'completed')

    // Event loggen
    await this.logEvent('task_created', task.id, {
      title: task.title,
      category: task.category,
      priority: task.priority,
    })

    return task
  }

  // ========================================
  // Phase 2: ANALYZE
  // ========================================

  async analyze(task: PipelineTask): Promise<PipelineTask> {
    console.log(`🔍 ANALYZE: ${task.title}`)

    await this.updateTaskStatus(task.id, 'analyzing', 'analyze')

    try {
      // IST-Analyse
      const analysis = {
        complexity: this.estimateComplexity(task),
        estimatedDuration: this.estimateDuration(task),
        dependencies: await this.identifyDependencies(task),
        affectedAreas: this.identifyAffectedAreas(task),
      }

      // Context aktualisieren
      await this.supabase
        .from('master_tasks')
        .update({
          context: {
            ...task.context,
            analysis,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)

      await this.recordPhaseHistory(task.id, 'analyze', 'completed', JSON.stringify(analysis))

      return {
        ...task,
        context: { ...task.context, analysis },
        currentPhase: 'classify',
      }
    } catch (error) {
      await this.recordPhaseHistory(task.id, 'analyze', 'failed', String(error))
      throw error
    }
  }

  // ========================================
  // Phase 3: CLASSIFY
  // ========================================

  async classify(task: PipelineTask): Promise<PipelineTask> {
    console.log(`🏷️ CLASSIFY: ${task.title}`)

    await this.updateTaskStatus(task.id, 'classifying', 'classify')

    try {
      // Kategorie bestätigen/anpassen
      const confirmedCategory = this.confirmCategory(task)

      // Priorität anpassen basierend auf Analyse
      const adjustedPriority = this.adjustPriority(task)

      // Erforderliche Capabilities ermitteln
      const requiredCapabilities = CATEGORY_CAPABILITY_MAP[confirmedCategory] || ['analysis']

      // Update Task
      const { data, error } = await this.supabase
        .from('master_tasks')
        .update({
          category: confirmedCategory,
          priority: adjustedPriority,
          context: {
            ...task.context,
            classification: {
              category: confirmedCategory,
              priority: adjustedPriority,
              requiredCapabilities,
              classifiedAt: new Date().toISOString(),
            },
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)
        .select()
        .single()

      if (error) throw error

      await this.recordPhaseHistory(task.id, 'classify', 'completed')

      return this.mapDbTaskToPipeline(data)
    } catch (error) {
      await this.recordPhaseHistory(task.id, 'classify', 'failed', String(error))
      throw error
    }
  }

  // ========================================
  // Phase 4: ASSIGN
  // ========================================

  async assign(task: PipelineTask): Promise<PipelineTask> {
    console.log(`👤 ASSIGN: ${task.title}`)

    await this.updateTaskStatus(task.id, 'assigning', 'assign')

    try {
      const classification = task.context.classification as {
        requiredCapabilities: AgentCapability[]
      }

      if (!classification?.requiredCapabilities) {
        throw new Error('Task wurde nicht klassifiziert')
      }

      // Suche verfügbaren Agent
      let assignedAgent: RegisteredAgent | null = null

      for (const capability of classification.requiredCapabilities) {
        assignedAgent = await findAvailableAgent(capability)
        if (assignedAgent) break
      }

      if (!assignedAgent) {
        // Kein Agent verfügbar → In Queue stellen
        await this.supabase
          .from('master_tasks')
          .update({
            status: 'queued',
            updated_at: new Date().toISOString(),
          })
          .eq('id', task.id)

        await this.recordPhaseHistory(
          task.id,
          'assign',
          'completed',
          'Kein Agent verfügbar - in Queue'
        )

        return {
          ...task,
          status: 'queued',
          currentPhase: 'assign',
        }
      }

      // Agent zuweisen
      await this.supabase
        .from('master_tasks')
        .update({
          assigned_agent_id: assignedAgent.id,
          status: 'queued',
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)

      // Agent-Workload erhöhen
      await updateAgentWorkload(assignedAgent.name, assignedAgent.workload + 1)

      await this.recordPhaseHistory(
        task.id,
        'assign',
        'completed',
        `Zugewiesen an ${assignedAgent.name}`
      )

      await this.logEvent('task_assigned', task.id, {
        agentId: assignedAgent.id,
        agentName: assignedAgent.name,
      })

      return {
        ...task,
        assignedAgentId: assignedAgent.id,
        assignedAgentName: assignedAgent.name,
        status: 'queued',
        currentPhase: 'execute',
      }
    } catch (error) {
      await this.recordPhaseHistory(task.id, 'assign', 'failed', String(error))
      throw error
    }
  }

  // ========================================
  // Phase 5: EXECUTE
  // ========================================

  async execute(task: PipelineTask): Promise<PipelineTask> {
    console.log(`⚡ EXECUTE: ${task.title}`)

    if (!task.assignedAgentId) {
      throw new Error('Task hat keinen zugewiesenen Agent')
    }

    await this.updateTaskStatus(task.id, 'in_progress', 'execute')
    await updateAgentStatus(task.assignedAgentName!, 'processing')

    const startTime = Date.now()

    try {
      // Task-Ausführung starten
      await this.supabase
        .from('master_tasks')
        .update({
          started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)

      // Hier würde die tatsächliche Ausführung stattfinden
      // Je nach Agent-Typ unterschiedliche Logik
      const result = await this.executeTaskByType(task)

      const durationMs = Date.now() - startTime

      // Ergebnis speichern
      const { data, error } = await this.supabase
        .from('master_tasks')
        .update({
          status: result.success ? 'completed' : 'failed',
          result: {
            ...result,
            metrics: {
              ...result.metrics,
              durationMs,
            },
          },
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)
        .select()
        .single()

      if (error) throw error

      // Agent-Workload reduzieren
      await updateAgentWorkload(
        task.assignedAgentName!,
        Math.max(0, (task.context.agentWorkload as number) || 1) - 1
      )
      await updateAgentStatus(task.assignedAgentName!, 'idle')

      await this.recordPhaseHistory(
        task.id,
        'execute',
        result.success ? 'completed' : 'failed',
        result.summary
      )

      await this.logEvent(result.success ? 'task_completed' : 'task_failed', task.id, {
        result,
        durationMs,
      })

      return this.mapDbTaskToPipeline(data)
    } catch (error) {
      const durationMs = Date.now() - startTime

      await this.supabase
        .from('master_tasks')
        .update({
          status: 'failed',
          result: {
            success: false,
            summary: String(error),
            metrics: { durationMs },
          },
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)

      await updateAgentStatus(task.assignedAgentName!, 'idle')
      await this.recordPhaseHistory(task.id, 'execute', 'failed', String(error))

      throw error
    }
  }

  // ========================================
  // Phase 6: MONITOR
  // ========================================

  async monitor(task: PipelineTask): Promise<PipelineTask> {
    console.log(`👁️ MONITOR: ${task.title}`)

    await this.updateTaskStatus(task.id, 'monitoring', 'monitor')

    // Sammle Metriken
    const metrics = {
      totalDuration: task.completedAt
        ? task.completedAt.getTime() - task.createdAt.getTime()
        : null,
      phaseCount: task.phaseHistory.length,
      hasErrors: task.errors.length > 0,
      result: task.result,
    }

    await this.recordPhaseHistory(task.id, 'monitor', 'completed', JSON.stringify(metrics))

    return {
      ...task,
      currentPhase: 'learn',
    }
  }

  // ========================================
  // Phase 7: LEARN
  // ========================================

  async learn(task: PipelineTask): Promise<PipelineTask> {
    console.log(`🧠 LEARN: ${task.title}`)

    try {
      // Learning-Entry erstellen
      const outcome = task.result?.success ? 'success' : 'failure'
      const pattern = this.extractPattern(task)

      await this.supabase.from('learning_entries').insert({
        task_id: task.id,
        agent_id: task.assignedAgentId,
        pattern,
        outcome,
        feedback: task.result?.summary,
        improvement_suggestion: outcome === 'failure' ? this.suggestImprovement(task) : null,
      })

      await this.recordPhaseHistory(task.id, 'learn', 'completed')

      await this.logEvent('task_learning_recorded', task.id, { pattern, outcome })

      return {
        ...task,
        currentPhase: 'learn',
      }
    } catch (error) {
      await this.recordPhaseHistory(task.id, 'learn', 'failed', String(error))
      // Learning-Fehler sind nicht kritisch
      console.warn('Learning-Phase fehlgeschlagen:', error)
      return task
    }
  }

  // ========================================
  // Full Pipeline Execution
  // ========================================

  async runPipeline(input: TaskInput): Promise<PipelineTask> {
    console.log('\n🚀 Pipeline gestartet für:', input.title)

    let task = await this.intake(input)

    try {
      task = await this.analyze(task)
      task = await this.classify(task)
      task = await this.assign(task)

      if (task.status !== 'queued' || task.assignedAgentId) {
        task = await this.execute(task)
        task = await this.monitor(task)
        task = await this.learn(task)
      }

      console.log('✅ Pipeline abgeschlossen:', task.status)
      return task
    } catch (error) {
      console.error('❌ Pipeline fehlgeschlagen:', error)

      // Fehler-Status setzen
      await this.supabase
        .from('master_tasks')
        .update({
          status: 'failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)

      task.status = 'failed'
      task.errors.push(String(error))

      return task
    }
  }

  // ========================================
  // Helper Methods
  // ========================================

  private async updateTaskStatus(
    taskId: string,
    status: TaskStatus,
    phase: PipelinePhase
  ): Promise<void> {
    await this.supabase
      .from('master_tasks')
      .update({
        status,
        current_phase: phase,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
  }

  private async recordPhaseHistory(
    taskId: string,
    phase: PipelinePhase,
    status: 'started' | 'completed' | 'failed' | 'skipped',
    details?: string
  ): Promise<void> {
    await this.supabase.from('event_log').insert({
      event_type: `pipeline_phase_${status}`,
      source: 'task-pipeline',
      task_id: taskId,
      payload: { phase, status, details },
      severity: status === 'failed' ? 'error' : 'info',
    })
  }

  private async logEvent(
    eventType: string,
    taskId: string,
    payload: Record<string, unknown>
  ): Promise<void> {
    await this.supabase.from('event_log').insert({
      event_type: eventType,
      source: 'task-pipeline',
      task_id: taskId,
      payload,
      severity: 'info',
    })
  }

  private estimateComplexity(task: PipelineTask): 'low' | 'medium' | 'high' {
    const descLength = task.description.length

    if (descLength < 100) return 'low'
    if (descLength < 500) return 'medium'
    return 'high'
  }

  private estimateDuration(task: PipelineTask): number {
    const complexityMap = { low: 60, medium: 300, high: 900 }
    const complexity = this.estimateComplexity(task)
    const priorityMultiplier = task.priority === 'critical' ? 0.5 : 1

    return complexityMap[complexity] * priorityMultiplier
  }

  private async identifyDependencies(_task: PipelineTask): Promise<string[]> {
    // In Produktion: Echte Abhängigkeitsanalyse
    return []
  }

  private identifyAffectedAreas(task: PipelineTask): string[] {
    const areas: string[] = []
    const desc = task.description.toLowerCase()

    if (desc.includes('api') || desc.includes('route')) areas.push('backend')
    if (desc.includes('component') || desc.includes('ui')) areas.push('frontend')
    if (desc.includes('database') || desc.includes('schema')) areas.push('database')
    if (desc.includes('test')) areas.push('testing')
    if (desc.includes('doc')) areas.push('documentation')

    return areas.length > 0 ? areas : ['general']
  }

  private confirmCategory(task: PipelineTask): TaskCategory {
    // Kategorie basierend auf Beschreibung bestätigen
    const desc = task.description.toLowerCase()

    if (desc.includes('bug') || desc.includes('fix') || desc.includes('fehler')) return 'bugfix'
    if (desc.includes('feature') || desc.includes('neu')) return 'feature'
    if (desc.includes('performance') || desc.includes('schneller')) return 'performance'
    if (desc.includes('security') || desc.includes('sicherheit')) return 'security'
    if (desc.includes('doc') || desc.includes('dokumentation')) return 'documentation'
    if (desc.includes('refactor')) return 'refactoring'

    return task.category
  }

  private adjustPriority(task: PipelineTask): TaskPriority {
    // Priorität basierend auf Analyse anpassen
    const analysis = task.context.analysis as { complexity: string } | undefined

    if (analysis?.complexity === 'high' && task.priority === 'low') {
      return 'medium'
    }

    return task.priority
  }

  private async executeTaskByType(task: PipelineTask): Promise<TaskResult> {
    // Placeholder für tatsächliche Ausführung
    // In Produktion: Delegation an den zugewiesenen Agent

    return {
      success: true,
      summary: `Task "${task.title}" wurde erfolgreich verarbeitet.`,
      data: {},
      metrics: {
        durationMs: 0,
      },
    }
  }

  private extractPattern(task: PipelineTask): string {
    return `${task.category}:${task.assignedAgentName || 'unassigned'}:${
      task.result?.success ? 'success' : 'failure'
    }`
  }

  private suggestImprovement(task: PipelineTask): string {
    if (!task.result?.success) {
      return `Task "${task.title}" ist fehlgeschlagen. Überprüfen Sie die Fehlermeldung und passen Sie die Eingabe an.`
    }
    return ''
  }

  private mapDbTaskToPipeline(db: Record<string, unknown>): PipelineTask {
    return {
      id: db.id as string,
      title: db.title as string,
      description: db.description as string,
      category: db.category as TaskCategory,
      priority: db.priority as TaskPriority,
      status: db.status as TaskStatus,
      currentPhase: (db.current_phase as PipelinePhase) || 'intake',
      source: db.source as string,
      sourceId: db.source_id as string | undefined,
      assignedAgentId: db.assigned_agent_id as string | undefined,
      assignedAgentName: undefined, // Wird separat geladen
      workflowId: db.workflow_id as string | undefined,
      parentTaskId: db.parent_task_id as string | undefined,
      context: (db.context as Record<string, unknown>) || {},
      metadata: (db.metadata as Record<string, unknown>) || {},
      result: db.result as TaskResult | undefined,
      startedAt: db.started_at ? new Date(db.started_at as string) : undefined,
      completedAt: db.completed_at ? new Date(db.completed_at as string) : undefined,
      createdAt: new Date(db.created_at as string),
      updatedAt: new Date(db.updated_at as string),
      phaseHistory: [],
      errors: [],
    }
  }
}

// ==========================================
// Exports
// ==========================================

export const taskPipeline = new TaskPipeline()

export async function submitTask(input: TaskInput): Promise<PipelineTask> {
  return taskPipeline.runPipeline(input)
}

export async function getTaskStatus(taskId: string): Promise<PipelineTask | null> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase.from('master_tasks').select('*').eq('id', taskId).single()

  if (error || !data) return null

  return taskPipeline['mapDbTaskToPipeline'](data)
}

export async function getPendingTasks(): Promise<PipelineTask[]> {
  const supabase = createMasterServiceClient()

  const { data, error } = await supabase
    .from('master_tasks')
    .select('*')
    .in('status', ['pending', 'queued'])
    .order('priority', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(50)

  if (error) throw error

  return (data || []).map((d) => taskPipeline['mapDbTaskToPipeline'](d))
}

export async function cancelTask(taskId: string): Promise<void> {
  const supabase = createMasterServiceClient()

  await supabase
    .from('master_tasks')
    .update({
      status: 'cancelled',
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
}
