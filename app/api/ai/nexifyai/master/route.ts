/**
 * NeXifyAI Master IQ API Route
 *
 * POST /api/ai/nexifyai/master
 *
 * Endpunkt für den Master IQ Orchestrator.
 * Nur für authentifizierte Admins/Master-Account zugänglich.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  initializeMasterIQ,
  runOrchestrationCycle,
  createMasterTask,
  getOrchestratorState,
  isOrchestratorActive,
  stopOrchestrator,
  // Agent Registry
  initializeAgentRegistry,
  getRegisteredAgents,
  getRegistryStatistics,
  runHealthChecks,
  // Task Pipeline
  submitTask,
  getPendingTasks,
  // Workflow Engine
  initializeWorkflows,
  runWorkflow,
  getWorkflowStatus,
  workflowEngine,
} from '@/lib/ai/nexifyai'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

// Erlaubte Actions
type MasterAction =
  | 'status'
  | 'initialize'
  | 'initialize_full'
  | 'orchestrate'
  | 'create_task'
  | 'submit_task'
  | 'get_agents'
  | 'get_statistics'
  | 'health_check'
  | 'get_pending_tasks'
  | 'run_workflow'
  | 'get_workflow_status'
  | 'get_workflows'
  | 'stop'

interface MasterRequest {
  action: MasterAction
  taskTitle?: string
  taskDescription?: string
  taskPriority?: 'low' | 'medium' | 'high' | 'critical'
  taskCategory?: string
  workflowName?: string
  executionId?: string
  input?: Record<string, unknown>
  metadata?: Record<string, unknown>
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 })
    }

    // Master IQ nur für Master-Account oder Admins
    const isMasterAccount = user.email?.toLowerCase() === 'nexify.login@gmail.com'

    if (!isMasterAccount) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin' && profile?.role !== 'owner') {
        return NextResponse.json({ error: 'Keine Berechtigung für Master IQ' }, { status: 403 })
      }
    }

    // Parse request
    const body: MasterRequest = await request.json()
    const { action } = body

    if (!action) {
      return NextResponse.json({ error: 'Action erforderlich' }, { status: 400 })
    }

    let response: Record<string, unknown> = {}

    switch (action) {
      case 'status':
        response = {
          success: true,
          isActive: isOrchestratorActive(),
          state: getOrchestratorState(),
        }
        break

      case 'initialize':
        const initState = await initializeMasterIQ()
        response = {
          success: true,
          message: 'Master IQ initialisiert',
          state: initState,
        }
        break

      case 'orchestrate':
        if (!isOrchestratorActive()) {
          await initializeMasterIQ()
        }
        await runOrchestrationCycle()
        response = {
          success: true,
          message: 'Orchestrierungszyklus abgeschlossen',
          state: getOrchestratorState(),
        }
        break

      case 'create_task':
        if (!body.taskTitle || !body.taskDescription) {
          return NextResponse.json(
            { error: 'taskTitle und taskDescription erforderlich' },
            { status: 400 }
          )
        }

        const task = await createMasterTask(body.taskTitle, body.taskDescription, {
          priority: body.taskPriority,
          category: body.taskCategory,
          metadata: body.metadata,
        })

        response = {
          success: true,
          message: 'Task erstellt',
          task,
        }
        break

      case 'initialize_full':
        // Vollständige Initialisierung: Orchestrator + Registry + Workflows
        await initializeMasterIQ()
        const agents = await initializeAgentRegistry()
        await initializeWorkflows()
        response = {
          success: true,
          message: 'Master IQ vollständig initialisiert',
          agentCount: agents.length,
          state: getOrchestratorState(),
        }
        break

      case 'submit_task':
        if (!body.taskTitle || !body.taskDescription) {
          return NextResponse.json(
            { error: 'taskTitle und taskDescription erforderlich' },
            { status: 400 }
          )
        }

        const pipelineTask = await submitTask({
          title: body.taskTitle,
          description: body.taskDescription,
          category: (body.taskCategory as any) || 'development',
          priority: body.taskPriority || 'medium',
          source: 'api',
          context: body.metadata,
        })

        response = {
          success: true,
          message: 'Task in Pipeline eingereicht',
          task: pipelineTask,
        }
        break

      case 'get_agents':
        const registeredAgents = await getRegisteredAgents()
        response = {
          success: true,
          agents: registeredAgents,
          count: registeredAgents.length,
        }
        break

      case 'get_statistics':
        const stats = await getRegistryStatistics()
        response = {
          success: true,
          statistics: stats,
        }
        break

      case 'health_check':
        const healthResults = await runHealthChecks()
        const healthMap: Record<string, boolean> = {}
        healthResults.forEach((value, key) => {
          healthMap[key] = value
        })
        response = {
          success: true,
          health: healthMap,
          allHealthy: Array.from(healthResults.values()).every((v) => v),
        }
        break

      case 'get_pending_tasks':
        const pendingTasks = await getPendingTasks()
        response = {
          success: true,
          tasks: pendingTasks,
          count: pendingTasks.length,
        }
        break

      case 'run_workflow':
        if (!body.workflowName) {
          return NextResponse.json({ error: 'workflowName erforderlich' }, { status: 400 })
        }

        const workflowExecution = await runWorkflow(body.workflowName, body.input)
        response = {
          success: true,
          message: `Workflow "${body.workflowName}" gestartet`,
          execution: workflowExecution,
        }
        break

      case 'get_workflow_status':
        if (!body.executionId) {
          return NextResponse.json({ error: 'executionId erforderlich' }, { status: 400 })
        }

        const execution = await getWorkflowStatus(body.executionId)
        response = {
          success: true,
          execution,
        }
        break

      case 'get_workflows':
        const workflows = await workflowEngine.getWorkflows()
        response = {
          success: true,
          workflows,
          count: workflows.length,
        }
        break

      case 'stop':
        await stopOrchestrator()
        response = {
          success: true,
          message: 'Master IQ gestoppt',
        }
        break

      default:
        return NextResponse.json({ error: `Unbekannte Action: ${action}` }, { status: 400 })
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Master IQ API Error:', error)
    return NextResponse.json(
      {
        error: 'Interner Serverfehler',
        details: error instanceof Error ? error.message : 'Unbekannt',
      },
      { status: 500 }
    )
  }
}

// GET für Status-Check
export async function GET(_request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 })
    }

    // Erweiterte Status-Info
    const stats = await getRegistryStatistics()

    return NextResponse.json({
      success: true,
      isActive: isOrchestratorActive(),
      state: getOrchestratorState(),
      statistics: stats,
      timestamp: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: 'Serverfehler' }, { status: 500 })
  }
}
