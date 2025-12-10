/**
 * NeXifyAI Master IQ - Supabase Client
 *
 * Separater Supabase-Client für den Master-Orchestrator.
 * Verwendet das dedizierte NeXifyAI-Supabase-Projekt (rdqcroayfdanqbaoubgi).
 *
 * ARCHITEKTUR:
 * - MyDispatch (ykfufejycdgwonrlbhzn) → SaaS-Plattform für Kunden
 * - NeXifyAI Master (rdqcroayfdanqbaoubgi) → Interner AI-Orchestrator
 * 
 * Projekt Details:
 * - Name: NeXifyAI Master
 * - Region: eu-north-1
 * - Organization: NeXify (rmrmidswfwiuchyqrycs)
 * - URL: https://rdqcroayfdanqbaoubgi.supabase.co
 */

import { createClient as createSupabaseClient, SupabaseClient } from '@supabase/supabase-js'

// Master IQ Supabase Configuration
const MASTER_CONFIG = {
  url: process.env.NEXIFYAI_MASTER_SUPABASE_URL || 'https://rdqcroayfdanqbaoubgi.supabase.co',
  anonKey: process.env.NEXIFYAI_MASTER_SUPABASE_ANON_KEY || '',
  serviceKey: process.env.NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY || '',
} as const

// Singleton clients
let masterClient: SupabaseClient | null = null
let masterServiceClient: SupabaseClient | null = null

/**
 * Create Master IQ Supabase client (anon)
 * Für öffentliche/eingeschränkte Operationen
 */
export function createMasterClient(): SupabaseClient {
  if (!masterClient) {
    if (!MASTER_CONFIG.url || !MASTER_CONFIG.anonKey) {
      throw new Error(
        'NeXifyAI Master Supabase nicht konfiguriert. NEXIFYAI_MASTER_SUPABASE_URL und NEXIFYAI_MASTER_SUPABASE_ANON_KEY erforderlich.'
      )
    }

    masterClient = createSupabaseClient(MASTER_CONFIG.url, MASTER_CONFIG.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  }
  return masterClient
}

/**
 * Create Master IQ Supabase client (service role)
 * Für administrative/vollständige Operationen (RLS bypass)
 */
export function createMasterServiceClient(): SupabaseClient {
  if (!masterServiceClient) {
    if (!MASTER_CONFIG.url || !MASTER_CONFIG.serviceKey) {
      throw new Error(
        'NeXifyAI Master Service-Rolle nicht konfiguriert. NEXIFYAI_MASTER_SUPABASE_SERVICE_KEY erforderlich.'
      )
    }

    masterServiceClient = createSupabaseClient(MASTER_CONFIG.url, MASTER_CONFIG.serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  }
  return masterServiceClient
}

// ==========================================
// Master IQ Datenbank-Typen
// ==========================================

export interface MasterTask {
  id: string
  title: string
  description: string
  status: 'pending' | 'assigned' | 'in_progress' | 'review' | 'completed' | 'failed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: string
  assigned_agent?: string
  assigned_agents?: string[]
  created_at: string
  updated_at: string
  completed_at?: string
  parent_task_id?: string
  metadata?: Record<string, unknown>
}

export interface MasterAgent {
  id: string
  name: string
  type: 'worker' | 'specialist' | 'reviewer' | 'orchestrator'
  capabilities: string[]
  status: 'idle' | 'busy' | 'offline' | 'error'
  current_task_id?: string
  metrics: {
    tasks_completed: number
    success_rate: number
    avg_completion_time: number
  }
  created_at: string
  last_active_at: string
}

export interface MasterWorkflow {
  id: string
  name: string
  description: string
  steps: WorkflowStep[]
  status: 'draft' | 'active' | 'paused' | 'completed'
  created_at: string
  updated_at: string
}

export interface WorkflowStep {
  id: string
  order: number
  action: string
  agent_type?: string
  input_from?: string
  output_to?: string
  conditions?: Record<string, unknown>
}

export interface SystemMetrics {
  id: string
  timestamp: string
  active_tasks: number
  active_agents: number
  pending_queue: number
  success_rate_24h: number
  avg_response_time: number
  error_count_24h: number
}

// ==========================================
// Master IQ Datenbankoperationen
// ==========================================

/**
 * Task-Management für Master IQ
 */
export const MasterTasks = {
  async create(task: Omit<MasterTask, 'id' | 'created_at' | 'updated_at'>) {
    const client = createMasterServiceClient()
    const { data, error } = await client.from('master_tasks').insert(task).select().single()

    if (error) throw error
    return data as MasterTask
  },

  async update(id: string, updates: Partial<MasterTask>) {
    const client = createMasterServiceClient()
    const { data, error } = await client
      .from('master_tasks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as MasterTask
  },

  async get(id: string) {
    const client = createMasterClient()
    const { data, error } = await client.from('master_tasks').select('*').eq('id', id).single()

    if (error) throw error
    return data as MasterTask
  },

  async list(filters?: { status?: string; priority?: string; limit?: number }) {
    const client = createMasterClient()
    let query = client.from('master_tasks').select('*')

    if (filters?.status) query = query.eq('status', filters.status)
    if (filters?.priority) query = query.eq('priority', filters.priority)
    if (filters?.limit) query = query.limit(filters.limit)

    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw error
    return data as MasterTask[]
  },

  async assign(taskId: string, agentId: string) {
    return this.update(taskId, {
      assigned_agent: agentId,
      status: 'assigned',
    })
  },
}

/**
 * Agent-Management für Master IQ
 */
export const MasterAgents = {
  async register(agent: Omit<MasterAgent, 'id' | 'created_at' | 'last_active_at'>) {
    const client = createMasterServiceClient()
    const { data, error } = await client.from('master_agents').insert(agent).select().single()

    if (error) throw error
    return data as MasterAgent
  },

  async heartbeat(agentId: string, status?: MasterAgent['status']) {
    const client = createMasterServiceClient()
    const { error } = await client
      .from('master_agents')
      .update({
        last_active_at: new Date().toISOString(),
        ...(status && { status }),
      })
      .eq('id', agentId)

    if (error) throw error
  },

  async getAvailable(capability?: string) {
    const client = createMasterClient()
    let query = client.from('master_agents').select('*').eq('status', 'idle')

    if (capability) {
      query = query.contains('capabilities', [capability])
    }

    const { data, error } = await query
    if (error) throw error
    return data as MasterAgent[]
  },

  async list() {
    const client = createMasterClient()
    const { data, error } = await client
      .from('master_agents')
      .select('*')
      .order('last_active_at', { ascending: false })

    if (error) throw error
    return data as MasterAgent[]
  },
}

/**
 * System-Metriken für Master IQ
 */
export const MasterMetrics = {
  async record(metrics: Omit<SystemMetrics, 'id' | 'timestamp'>) {
    const client = createMasterServiceClient()
    const { data, error } = await client.from('system_metrics').insert(metrics).select().single()

    if (error) throw error
    return data as SystemMetrics
  },

  async getLatest() {
    const client = createMasterClient()
    const { data, error } = await client
      .from('system_metrics')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data as SystemMetrics | null
  },

  async getHistory(hours: number = 24) {
    const client = createMasterClient()
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()

    const { data, error } = await client
      .from('system_metrics')
      .select('*')
      .gte('timestamp', since)
      .order('timestamp', { ascending: true })

    if (error) throw error
    return data as SystemMetrics[]
  },
}

export default {
  createMasterClient,
  createMasterServiceClient,
  MasterTasks,
  MasterAgents,
  MasterMetrics,
}
