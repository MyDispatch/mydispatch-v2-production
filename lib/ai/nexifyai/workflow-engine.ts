/**
 * NeXifyAI Workflow Engine
 *
 * Ausführung von vordefinierten Workflows mit Multi-Agent-Koordination.
 * Unterstützt sequenzielle und parallele Phasen.
 */

import { createMasterServiceClient } from './master-client'
import { findAvailableAgent, updateAgentStatus, type RegisteredAgent } from './agent-registry'
import { submitTask, type TaskInput } from './task-pipeline'

// ==========================================
// Typen
// ==========================================

export type WorkflowStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled'

export interface WorkflowPhase {
  id: string
  name: string
  description?: string
  agentType: string
  actions: string[]
  dependsOn?: string[] // IDs vorheriger Phasen
  timeout?: number // in Sekunden
  retryCount?: number
  parallel?: boolean // Kann parallel ausgeführt werden
}

export interface WorkflowDefinition {
  id: string
  name: string
  description: string
  triggerType: 'manual' | 'scheduled' | 'event' | 'api'
  phases: WorkflowPhase[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  workflowName: string
  status: WorkflowStatus
  currentPhaseId?: string
  input: Record<string, unknown>
  output?: Record<string, unknown>
  phaseResults: PhaseResult[]
  startedAt: Date
  completedAt?: Date
  error?: string
}

export interface PhaseResult {
  phaseId: string
  phaseName: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped'
  agentId?: string
  agentName?: string
  taskIds: string[]
  output?: unknown
  startedAt?: Date
  completedAt?: Date
  error?: string
}

// ==========================================
// Standard-Workflows
// ==========================================

export const STANDARD_WORKFLOWS: Omit<WorkflowDefinition, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // WF-001: Feature Implementation
  {
    name: 'feature-implementation',
    description: 'Vollständige Feature-Entwicklung von Anforderung bis Dokumentation',
    triggerType: 'manual',
    isActive: true,
    phases: [
      {
        id: 'requirements',
        name: 'Anforderungsanalyse',
        description: 'Analysiere Anforderungen und erstelle Spezifikation',
        agentType: 'decision-maker',
        actions: ['analyze-request', 'create-spec'],
        timeout: 600,
      },
      {
        id: 'design',
        name: 'Design',
        description: 'Architektur- und API-Design erstellen',
        agentType: 'autonomous-developer',
        actions: ['architecture-design', 'api-design'],
        dependsOn: ['requirements'],
        timeout: 900,
      },
      {
        id: 'implementation',
        name: 'Implementierung',
        description: 'Code generieren und integrieren',
        agentType: 'autonomous-developer',
        actions: ['code-generation', 'integration'],
        dependsOn: ['design'],
        timeout: 1800,
      },
      {
        id: 'quality',
        name: 'Qualitätsprüfung',
        description: 'Code-Review und Test-Coverage',
        agentType: 'qa',
        actions: ['code-review', 'test-coverage'],
        dependsOn: ['implementation'],
        timeout: 600,
      },
      {
        id: 'documentation',
        name: 'Dokumentation',
        description: 'Dokumentation aktualisieren',
        agentType: 'autonomous-developer',
        actions: ['update-docs', 'update-changelog'],
        dependsOn: ['quality'],
        timeout: 300,
      },
    ],
  },

  // WF-002: Bug Fix
  {
    name: 'bug-fix',
    description: 'Schnelle Fehlerbehebung mit Diagnose und Verifikation',
    triggerType: 'manual',
    isActive: true,
    phases: [
      {
        id: 'diagnosis',
        name: 'Diagnose',
        description: 'Fehler analysieren und Ursache identifizieren',
        agentType: 'maintenance',
        actions: ['analyze-error', 'identify-cause'],
        timeout: 300,
      },
      {
        id: 'fix',
        name: 'Behebung',
        description: 'Fix implementieren und testen',
        agentType: 'autonomous-developer',
        actions: ['implement-fix', 'test-fix'],
        dependsOn: ['diagnosis'],
        timeout: 600,
      },
      {
        id: 'verify',
        name: 'Verifikation',
        description: 'Regression-Tests und Verifizierung',
        agentType: 'qa',
        actions: ['regression-test', 'verify-fix'],
        dependsOn: ['fix'],
        timeout: 300,
      },
    ],
  },

  // WF-003: Performance Optimization
  {
    name: 'performance-optimization',
    description: 'Performance-Analyse und -Optimierung',
    triggerType: 'manual',
    isActive: true,
    phases: [
      {
        id: 'analysis',
        name: 'Performance-Analyse',
        description: 'Profiling und Bottleneck-Erkennung',
        agentType: 'maintenance',
        actions: ['performance-profiling', 'bottleneck-detection'],
        timeout: 600,
      },
      {
        id: 'optimization',
        name: 'Optimierung',
        description: 'Code optimieren und Caching implementieren',
        agentType: 'autonomous-developer',
        actions: ['optimize-code', 'cache-implementation'],
        dependsOn: ['analysis'],
        timeout: 900,
      },
      {
        id: 'validation',
        name: 'Validierung',
        description: 'Benchmark und Load-Test',
        agentType: 'qa',
        actions: ['benchmark', 'load-test'],
        dependsOn: ['optimization'],
        timeout: 600,
      },
    ],
  },

  // WF-004: Documentation Update
  {
    name: 'documentation-update',
    description: 'Dokumentation scannen und aktualisieren',
    triggerType: 'scheduled',
    isActive: true,
    phases: [
      {
        id: 'audit',
        name: 'Audit',
        description: 'Codebase scannen und veraltete Docs identifizieren',
        agentType: 'autonomous-developer',
        actions: ['scan-codebase', 'identify-outdated'],
        timeout: 300,
      },
      {
        id: 'update',
        name: 'Aktualisierung',
        description: 'Dokumentation aktualisieren',
        agentType: 'autonomous-developer',
        actions: ['update-docs', 'sync-diagrams'],
        dependsOn: ['audit'],
        timeout: 600,
      },
      {
        id: 'review',
        name: 'Review',
        description: 'Genauigkeit prüfen und Links validieren',
        agentType: 'qa',
        actions: ['verify-accuracy', 'check-links'],
        dependsOn: ['update'],
        timeout: 300,
      },
    ],
  },

  // WF-005: Security Audit
  {
    name: 'security-audit',
    description: 'Sicherheitsüberprüfung der Codebase',
    triggerType: 'scheduled',
    isActive: true,
    phases: [
      {
        id: 'scan',
        name: 'Security Scan',
        description: 'SAST und Dependency-Scan durchführen',
        agentType: 'qa',
        actions: ['sast-scan', 'dependency-check'],
        timeout: 600,
      },
      {
        id: 'analyze',
        name: 'Analyse',
        description: 'Findings analysieren und priorisieren',
        agentType: 'decision-maker',
        actions: ['analyze-findings', 'prioritize-issues'],
        dependsOn: ['scan'],
        timeout: 300,
      },
      {
        id: 'remediate',
        name: 'Behebung',
        description: 'Kritische Findings beheben',
        agentType: 'autonomous-developer',
        actions: ['fix-critical', 'update-dependencies'],
        dependsOn: ['analyze'],
        timeout: 900,
      },
      {
        id: 'verify',
        name: 'Verifizierung',
        description: 'Fixes verifizieren',
        agentType: 'qa',
        actions: ['rescan', 'verify-fixes'],
        dependsOn: ['remediate'],
        timeout: 300,
      },
    ],
  },

  // WF-006: Daily Maintenance
  {
    name: 'daily-maintenance',
    description: 'Tägliche automatische Wartung',
    triggerType: 'scheduled',
    isActive: true,
    phases: [
      {
        id: 'health-check',
        name: 'Health Check',
        description: 'System-Gesundheitsprüfung',
        agentType: 'maintenance',
        actions: ['check-services', 'check-agents'],
        timeout: 120,
      },
      {
        id: 'cleanup',
        name: 'Cleanup',
        description: 'Alte Logs und temporäre Daten bereinigen',
        agentType: 'maintenance',
        actions: ['cleanup-logs', 'cleanup-temp'],
        dependsOn: ['health-check'],
        timeout: 180,
        parallel: true,
      },
      {
        id: 'metrics',
        name: 'Metriken',
        description: 'Tagesmetriken sammeln und speichern',
        agentType: 'orchestrator',
        actions: ['collect-metrics', 'generate-report'],
        dependsOn: ['health-check'],
        timeout: 120,
        parallel: true,
      },
    ],
  },
]

// ==========================================
// Workflow Engine Class
// ==========================================

export class WorkflowEngine {
  private supabase = createMasterServiceClient()
  private activeExecutions: Map<string, WorkflowExecution> = new Map()

  // ========================================
  // Workflow Management
  // ========================================

  /**
   * Initialisiere Standard-Workflows in der Datenbank
   */
  async initializeStandardWorkflows(): Promise<void> {
    console.log('📋 Initialisiere Standard-Workflows...')

    for (const workflow of STANDARD_WORKFLOWS) {
      try {
        const { data: existing } = await this.supabase
          .from('master_workflows')
          .select('id')
          .eq('name', workflow.name)
          .single()

        if (existing) {
          // Update
          await this.supabase
            .from('master_workflows')
            .update({
              description: workflow.description,
              trigger_type: workflow.triggerType,
              phases: workflow.phases,
              is_active: workflow.isActive,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existing.id)

          console.log(`  ✓ ${workflow.name} aktualisiert`)
        } else {
          // Insert
          await this.supabase.from('master_workflows').insert({
            name: workflow.name,
            description: workflow.description,
            trigger_type: workflow.triggerType,
            phases: workflow.phases,
            is_active: workflow.isActive,
          })

          console.log(`  ✓ ${workflow.name} erstellt`)
        }
      } catch (error) {
        console.error(`  ✗ Fehler bei ${workflow.name}:`, error)
      }
    }

    console.log('✅ Standard-Workflows initialisiert')
  }

  /**
   * Lade alle Workflows
   */
  async getWorkflows(): Promise<WorkflowDefinition[]> {
    const { data, error } = await this.supabase
      .from('master_workflows')
      .select('*')
      .order('name', { ascending: true })

    if (error) throw error

    return (data || []).map(this.mapDbToWorkflow)
  }

  /**
   * Lade Workflow nach Name
   */
  async getWorkflowByName(name: string): Promise<WorkflowDefinition | null> {
    const { data, error } = await this.supabase
      .from('master_workflows')
      .select('*')
      .eq('name', name)
      .single()

    if (error || !data) return null
    return this.mapDbToWorkflow(data)
  }

  // ========================================
  // Workflow Execution
  // ========================================

  /**
   * Starte Workflow-Ausführung
   */
  async startWorkflow(
    workflowName: string,
    input: Record<string, unknown> = {}
  ): Promise<WorkflowExecution> {
    console.log(`\n🚀 Starte Workflow: ${workflowName}`)

    // Workflow laden
    const workflow = await this.getWorkflowByName(workflowName)
    if (!workflow) {
      throw new Error(`Workflow "${workflowName}" nicht gefunden`)
    }

    if (!workflow.isActive) {
      throw new Error(`Workflow "${workflowName}" ist nicht aktiv`)
    }

    // Execution erstellen
    const { data: execution, error } = await this.supabase
      .from('workflow_executions')
      .insert({
        workflow_id: workflow.id,
        status: 'running',
        input,
        phase_results: workflow.phases.map((p) => ({
          phaseId: p.id,
          phaseName: p.name,
          status: 'pending',
          taskIds: [],
        })),
        started_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    const workflowExecution: WorkflowExecution = {
      id: execution.id,
      workflowId: workflow.id,
      workflowName: workflow.name,
      status: 'running',
      input,
      phaseResults: execution.phase_results,
      startedAt: new Date(execution.started_at),
    }

    this.activeExecutions.set(execution.id, workflowExecution)

    // Log Event
    await this.logEvent('workflow_started', execution.id, {
      workflowName,
      input,
    })

    // Workflow asynchron ausführen
    this.executeWorkflow(workflow, workflowExecution).catch((err) => {
      console.error(`Workflow ${workflowName} fehlgeschlagen:`, err)
    })

    return workflowExecution
  }

  /**
   * Führe Workflow aus
   */
  private async executeWorkflow(
    workflow: WorkflowDefinition,
    execution: WorkflowExecution
  ): Promise<void> {
    const completedPhases: Set<string> = new Set()

    try {
      for (const phase of workflow.phases) {
        // Prüfe Abhängigkeiten
        if (phase.dependsOn) {
          const allDependenciesMet = phase.dependsOn.every((dep) => completedPhases.has(dep))
          if (!allDependenciesMet) {
            console.log(`  ⏳ Phase ${phase.name} wartet auf Abhängigkeiten`)
            continue
          }
        }

        // Phase ausführen
        console.log(`  ▶️ Phase: ${phase.name}`)
        const result = await this.executePhase(phase, execution)

        // Ergebnis speichern
        const phaseIndex = execution.phaseResults.findIndex((p) => p.phaseId === phase.id)
        if (phaseIndex !== -1) {
          execution.phaseResults[phaseIndex] = result
        }

        await this.updateExecution(execution)

        if (result.status === 'failed') {
          throw new Error(`Phase ${phase.name} fehlgeschlagen: ${result.error}`)
        }

        completedPhases.add(phase.id)
        console.log(`  ✓ Phase ${phase.name} abgeschlossen`)
      }

      // Workflow erfolgreich abgeschlossen
      execution.status = 'completed'
      execution.completedAt = new Date()

      await this.updateExecution(execution)
      await this.logEvent('workflow_completed', execution.id, {
        duration: execution.completedAt.getTime() - execution.startedAt.getTime(),
      })

      console.log(`✅ Workflow ${workflow.name} abgeschlossen`)
    } catch (error) {
      execution.status = 'failed'
      execution.error = String(error)
      execution.completedAt = new Date()

      await this.updateExecution(execution)
      await this.logEvent('workflow_failed', execution.id, {
        error: String(error),
      })

      throw error
    } finally {
      this.activeExecutions.delete(execution.id)
    }
  }

  /**
   * Führe einzelne Phase aus
   */
  private async executePhase(
    phase: WorkflowPhase,
    execution: WorkflowExecution
  ): Promise<PhaseResult> {
    const result: PhaseResult = {
      phaseId: phase.id,
      phaseName: phase.name,
      status: 'running',
      taskIds: [],
      startedAt: new Date(),
    }

    try {
      // Agent finden
      const agent = await this.findAgentForPhase(phase)

      if (!agent) {
        throw new Error(`Kein verfügbarer Agent für Typ ${phase.agentType}`)
      }

      result.agentId = agent.id
      result.agentName = agent.name

      await updateAgentStatus(agent.name, 'processing')

      // Tasks für jede Aktion erstellen
      for (const action of phase.actions) {
        const taskInput: TaskInput = {
          title: `${phase.name}: ${action}`,
          description: `Workflow: ${execution.workflowName}\nPhase: ${
            phase.name
          }\nAktion: ${action}\n\nKontext: ${JSON.stringify(execution.input)}`,
          category: 'development',
          priority: 'high',
          source: 'system',
          sourceId: execution.id,
          context: {
            workflowId: execution.workflowId,
            executionId: execution.id,
            phaseId: phase.id,
            action,
          },
        }

        const task = await submitTask(taskInput)
        result.taskIds.push(task.id)
      }

      await updateAgentStatus(agent.name, 'idle')

      result.status = 'completed'
      result.completedAt = new Date()

      return result
    } catch (error) {
      result.status = 'failed'
      result.error = String(error)
      result.completedAt = new Date()

      return result
    }
  }

  /**
   * Finde Agent für Phase
   */
  private async findAgentForPhase(phase: WorkflowPhase): Promise<RegisteredAgent | null> {
    // Mapping von agentType zu Capability
    const typeToCapability: Record<string, string> = {
      orchestrator: 'orchestration',
      'autonomous-developer': 'implementation',
      'decision-maker': 'change-requests',
      qa: 'code-review',
      maintenance: 'self-heal',
      'prompt-engineer': 'prompt-analysis',
    }

    const capability = typeToCapability[phase.agentType] || 'analysis'
    return findAvailableAgent(capability as any)
  }

  /**
   * Update Execution in DB
   */
  private async updateExecution(execution: WorkflowExecution): Promise<void> {
    await this.supabase
      .from('workflow_executions')
      .update({
        status: execution.status,
        current_phase_id: execution.currentPhaseId,
        output: execution.output,
        phase_results: execution.phaseResults,
        completed_at: execution.completedAt?.toISOString(),
        error: execution.error,
        updated_at: new Date().toISOString(),
      })
      .eq('id', execution.id)
  }

  // ========================================
  // Execution Management
  // ========================================

  /**
   * Lade Execution-Status
   */
  async getExecution(executionId: string): Promise<WorkflowExecution | null> {
    const { data, error } = await this.supabase
      .from('workflow_executions')
      .select('*, master_workflows(name)')
      .eq('id', executionId)
      .single()

    if (error || !data) return null

    return {
      id: data.id,
      workflowId: data.workflow_id,
      workflowName: data.master_workflows?.name || 'Unknown',
      status: data.status,
      currentPhaseId: data.current_phase_id,
      input: data.input,
      output: data.output,
      phaseResults: data.phase_results || [],
      startedAt: new Date(data.started_at),
      completedAt: data.completed_at ? new Date(data.completed_at) : undefined,
      error: data.error,
    }
  }

  /**
   * Lade aktive Executions
   */
  async getActiveExecutions(): Promise<WorkflowExecution[]> {
    const { data, error } = await this.supabase
      .from('workflow_executions')
      .select('*, master_workflows(name)')
      .in('status', ['running', 'paused'])
      .order('started_at', { ascending: false })

    if (error) throw error

    return (data || []).map((d) => ({
      id: d.id,
      workflowId: d.workflow_id,
      workflowName: d.master_workflows?.name || 'Unknown',
      status: d.status,
      currentPhaseId: d.current_phase_id,
      input: d.input,
      output: d.output,
      phaseResults: d.phase_results || [],
      startedAt: new Date(d.started_at),
      completedAt: d.completed_at ? new Date(d.completed_at) : undefined,
      error: d.error,
    }))
  }

  /**
   * Pausiere Execution
   */
  async pauseExecution(executionId: string): Promise<void> {
    await this.supabase
      .from('workflow_executions')
      .update({
        status: 'paused',
        updated_at: new Date().toISOString(),
      })
      .eq('id', executionId)
  }

  /**
   * Breche Execution ab
   */
  async cancelExecution(executionId: string): Promise<void> {
    await this.supabase
      .from('workflow_executions')
      .update({
        status: 'cancelled',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', executionId)

    this.activeExecutions.delete(executionId)
  }

  // ========================================
  // Helper Methods
  // ========================================

  private mapDbToWorkflow(db: Record<string, unknown>): WorkflowDefinition {
    return {
      id: db.id as string,
      name: db.name as string,
      description: db.description as string,
      triggerType: db.trigger_type as 'manual' | 'scheduled' | 'event' | 'api',
      phases: db.phases as WorkflowPhase[],
      isActive: db.is_active as boolean,
      createdAt: new Date(db.created_at as string),
      updatedAt: new Date(db.updated_at as string),
    }
  }

  private async logEvent(
    eventType: string,
    executionId: string,
    payload: Record<string, unknown>
  ): Promise<void> {
    await this.supabase.from('event_log').insert({
      event_type: eventType,
      source: 'workflow-engine',
      payload: { ...payload, executionId },
      severity: eventType.includes('failed') ? 'error' : 'info',
    })
  }
}

// ==========================================
// Exports
// ==========================================

export const workflowEngine = new WorkflowEngine()

export async function initializeWorkflows(): Promise<void> {
  await workflowEngine.initializeStandardWorkflows()
}

export async function runWorkflow(
  name: string,
  input?: Record<string, unknown>
): Promise<WorkflowExecution> {
  return workflowEngine.startWorkflow(name, input)
}

export async function getWorkflowStatus(executionId: string): Promise<WorkflowExecution | null> {
  return workflowEngine.getExecution(executionId)
}
