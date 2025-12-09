/**
 * NeXifyAI - Autonomous MyDispatch Agent
 *
 * Main entry point for the NeXifyAI agent system.
 *
 * @module lib/ai/nexifyai
 */

// Main agent interface
export {
  initializeSession,
  getSession,
  processMessage,
  executeTask,
  getSessionSummary,
  endSession,
  chat,
  runTask,
  getLearningReport,
  NEXIFYAI_CONFIG,
} from './agent'

// Types (from ./types - original agent types)
export type {
  Task,
  TaskStatus as AgentTaskStatus,
  TaskPriority as AgentTaskPriority,
  TaskCategory as AgentTaskCategory,
  TaskContext,
  TaskResult as AgentTaskResult,
  ChatMessage,
  AgentSession,
  AgentConfig,
  AgentTool,
  VectorSearchResult,
  VectorStoreSyncStatus,
  LearningEntry,
  AgentMetrics,
  ToolCall,
} from './types'

// Task management
export {
  createTask,
  getTask,
  updateTask,
  setTaskStatus,
  completeTask,
  listTasks,
  deleteTask,
  getTaskStats,
  formatTask,
  formatTaskList,
  exportTasks,
  importTasks,
  clearAllTasks,
} from './task-manager'

// Learning & metrics
export {
  recordLearning,
  findSimilarLearnings,
  getSuccessfulPatterns,
  getImprovementSuggestions,
  getLearningsSummary,
  getMetrics,
  updateMetrics,
  exportLearnings,
  importLearnings,
  clearLearnings,
} from './learning-manager'

// OpenAI client functions
export {
  getOpenAIClient,
  createThread,
  addMessage,
  runAssistant,
  waitForRunCompletion,
  getThreadMessages,
  searchVectorStore,
  uploadToVectorStore,
  getVectorStoreSyncStatus,
  updateAssistant,
  deleteThread,
} from './client'

// Vector store sync
export {
  getFilesToSync,
  prepareFileContent,
  syncAllFiles,
  syncFiles,
  listVectorStoreFiles,
  deleteFromVectorStore,
  clearVectorStore,
  getSyncReport,
} from './vector-sync'

// Configuration
export { buildAgentConfig, AGENT_TOOLS, NEXIFYAI_SYSTEM_PROMPT } from './config'

// ==========================================
// Master IQ - Orchestrator & Multi-Project Support
// ==========================================

// Master IQ Supabase Client (separates Projekt: twkdrljfjkbypyhdnhyw)
export {
  createMasterClient,
  createMasterServiceClient,
  MasterTasks,
  MasterAgents,
  MasterMetrics,
} from './master-client'

export type {
  MasterTask,
  MasterAgent,
  MasterWorkflow,
  WorkflowStep,
  SystemMetrics,
} from './master-client'

// Master IQ Orchestrator
export {
  initializeMasterIQ,
  runOrchestrationCycle,
  createMasterTask,
  assignTask,
  getOrchestratorState,
  isOrchestratorActive,
  stopOrchestrator,
} from './master-orchestrator'

export type {
  WorkflowPhase as OrchestratorPhase,
  OrchestratorState,
  TaskAssignment,
  OrchestrationPlan,
} from './master-orchestrator'

// ==========================================
// Agent Registry - Zentrale Agent-Verwaltung
// ==========================================

export {
  AGENT_DEFINITIONS,
  initializeAgentRegistry,
  getRegisteredAgents,
  getAgentByName,
  getAgentsByLevel,
  getAgentsByCapability,
  updateAgentStatus,
  updateAgentWorkload,
  findAvailableAgent,
  runHealthChecks,
  getRegistryStatistics,
} from './agent-registry'

export type {
  AgentLevel,
  AgentType,
  AgentStatus,
  AgentCapability,
  AgentDefinition,
  RegisteredAgent,
  RegistryStatistics,
} from './agent-registry'

// ==========================================
// Task Pipeline - 7-Phasen-Verarbeitung
// ==========================================

export {
  TaskPipeline,
  taskPipeline,
  submitTask,
  getTaskStatus,
  getPendingTasks,
  cancelTask,
} from './task-pipeline'

export type {
  TaskCategory,
  TaskPriority,
  TaskStatus as PipelineTaskStatus,
  PipelinePhase,
  TaskInput,
  PipelineTask,
  TaskResult,
  PhaseHistoryEntry,
} from './task-pipeline'

// ==========================================
// Workflow Engine - Multi-Agent-Koordination
// ==========================================

export {
  STANDARD_WORKFLOWS,
  WorkflowEngine,
  workflowEngine,
  initializeWorkflows,
  runWorkflow,
  getWorkflowStatus,
} from './workflow-engine'

export type {
  WorkflowStatus,
  WorkflowPhase,
  WorkflowDefinition,
  WorkflowExecution,
  PhaseResult,
} from './workflow-engine'
