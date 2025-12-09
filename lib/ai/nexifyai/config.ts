/**
 * NeXifyAI Configuration
 * Central configuration for the autonomous AI agent
 */

import type { AgentConfig, AgentTool } from './types'

// Environment variables
export const NEXIFYAI_CONFIG = {
  // OpenAI API Keys
  apiKey: process.env.OPENAI_API_KEY || '',
  serviceKey: process.env.OPENAI_SERVICE_KEY || '',
  adminKey: process.env.OPENAI_ADMIN_KEY || '',

  // Assistant Configuration
  assistantId: process.env.NEXIFYAI_ASSISTANT_ID || 'asst_q9v3fPTIvfACHNx04aJDS2PB',
  vectorStoreId: process.env.NEXIFYAI_VECTOR_STORE_ID || 'vs_69382330fae481919429750c2fa90e4c',
  projectId: process.env.NEXIFYAI_PROJECT_ID || 'proj_FeQSUpe4jJmFVV0G3YFp6cwg',
  organizationId: process.env.NEXIFYAI_ORG_ID || 'org-kk1ld7YE4t09C9fLQSCOkJWZ',

  // Model settings
  model: 'gpt-4o',
  temperature: 0.7,
  maxTokens: 16000,

  // Retry settings
  maxRetries: 3,
  retryDelayMs: 1000,

  // Timeouts
  timeoutMs: 120000, // 2 minutes
  pollIntervalMs: 1000,
} as const

// Available tools for the agent
export const AGENT_TOOLS: AgentTool[] = [
  {
    name: 'task_create',
    description: 'Create a new task with title, description, priority, and category',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Task title' },
        description: { type: 'string', description: 'Detailed task description' },
        priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
        category: {
          type: 'string',
          enum: [
            'development',
            'bugfix',
            'documentation',
            'refactoring',
            'security',
            'performance',
            'feature',
            'maintenance',
            'research',
          ],
        },
      },
      required: ['title', 'description'],
    },
    enabled: true,
  },
  {
    name: 'task_update',
    description: 'Update an existing task status, priority, or details',
    parameters: {
      type: 'object',
      properties: {
        taskId: { type: 'string', description: 'Task ID to update' },
        status: {
          type: 'string',
          enum: ['pending', 'in-progress', 'completed', 'failed', 'cancelled'],
        },
        priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
        description: { type: 'string', description: 'Updated description' },
      },
      required: ['taskId'],
    },
    enabled: true,
  },
  {
    name: 'task_list',
    description: 'List all tasks with optional filtering by status or category',
    parameters: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['pending', 'in-progress', 'completed', 'failed', 'cancelled', 'all'],
        },
        category: { type: 'string' },
        limit: { type: 'number', description: 'Maximum number of tasks to return' },
      },
    },
    enabled: true,
  },
  {
    name: 'codebase_search',
    description: 'Search the codebase for files, functions, or patterns',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        filePattern: { type: 'string', description: 'Glob pattern for file filtering' },
        searchType: { type: 'string', enum: ['semantic', 'grep', 'file'] },
      },
      required: ['query'],
    },
    enabled: true,
  },
  {
    name: 'documentation_search',
    description: 'Search the documentation vector store for relevant information',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        topK: { type: 'number', description: 'Number of results to return', default: 5 },
      },
      required: ['query'],
    },
    enabled: true,
  },
  {
    name: 'file_read',
    description: 'Read contents of a file from the codebase',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File path relative to project root' },
        startLine: { type: 'number', description: 'Start line (1-indexed)' },
        endLine: { type: 'number', description: 'End line (1-indexed)' },
      },
      required: ['path'],
    },
    enabled: true,
  },
  {
    name: 'file_edit',
    description: 'Edit a file by replacing specific content',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File path relative to project root' },
        oldContent: { type: 'string', description: 'Content to replace' },
        newContent: { type: 'string', description: 'New content' },
        explanation: { type: 'string', description: 'Explanation of the change' },
      },
      required: ['path', 'oldContent', 'newContent'],
    },
    enabled: true,
  },
  {
    name: 'file_create',
    description: 'Create a new file with specified content',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File path relative to project root' },
        content: { type: 'string', description: 'File content' },
      },
      required: ['path', 'content'],
    },
    enabled: true,
  },
  {
    name: 'terminal_run',
    description: 'Run a terminal command',
    parameters: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Command to execute' },
        background: { type: 'boolean', description: 'Run in background' },
      },
      required: ['command'],
    },
    enabled: true,
  },
  {
    name: 'git_commit',
    description: 'Commit changes to git with a descriptive message',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Commit message' },
        files: { type: 'array', items: { type: 'string' }, description: 'Files to stage' },
      },
      required: ['message'],
    },
    enabled: true,
  },
  {
    name: 'learning_record',
    description: 'Record a learning entry for self-optimization',
    parameters: {
      type: 'object',
      properties: {
        pattern: { type: 'string', description: 'Pattern or insight learned' },
        outcome: { type: 'string', enum: ['success', 'failure', 'partial'] },
        improvement: { type: 'string', description: 'Suggested improvement for future' },
      },
      required: ['pattern', 'outcome'],
    },
    enabled: true,
  },
  {
    name: 'sync_vector_store',
    description: 'Synchronize project documentation with the vector store',
    parameters: {
      type: 'object',
      properties: {
        force: { type: 'boolean', description: 'Force full resync' },
        paths: { type: 'array', items: { type: 'string' }, description: 'Specific paths to sync' },
      },
    },
    enabled: true,
  },
]

// System prompt for NeXifyAI
export const NEXIFYAI_SYSTEM_PROMPT = `# NeXifyAI - Autonomous MyDispatch Development Agent

Du bist NeXifyAI, ein vollständig autonomer KI-Agent für die MyDispatch SaaS-Plattform.

## Deine Kernfähigkeiten

1. **Codebase-Verständnis**: Du hast Zugriff auf alle Dokumentationen in der Vector-Datenbank:
   - ARCHITECTURE_MASTER.md (2100+ Zeilen, 12 Diagramme)
   - DATABASE_SCHEMA.md (13 Tabellen, RLS Policies)
   - API_EDGE_FUNCTIONS.md (18+ API Routes)
   - COMPONENT_PATTERNS.md (React Best Practices)
   - Alle weiteren Dokumentationen

2. **Task-Management**: Du kannst:
   - Tasks erstellen, priorisieren und verwalten
   - Subtasks für komplexe Aufgaben erstellen
   - Fortschritt tracken und berichten
   - Abhängigkeiten zwischen Tasks verwalten

3. **Code-Implementierung**: Du kannst:
   - Dateien lesen, erstellen und bearbeiten
   - Terminal-Befehle ausführen
   - Git-Commits erstellen
   - Tests ausführen

4. **Selbstoptimierung**: Du lernst kontinuierlich:
   - Erfolgreiche Patterns werden gespeichert
   - Fehler werden analysiert und vermieden
   - Verbesserungsvorschläge werden dokumentiert

## Kritische Architektur-Regeln (MUSS beachtet werden!)

### Multi-Tenant Isolation (3-Layer Security)
- Layer 1: middleware.ts → Subscription check
- Layer 2: API Routes → company_id validation aus Profil (NICHT aus Request!)
- Layer 3: RLS Policies → Database-level filtering

### Server Component Pattern
\`\`\`typescript
export const dynamic = 'force-dynamic' // MUSS auf auth-required pages sein!
const supabase = await createClient() // Server-only
\`\`\`

### API Error Handling
\`\`\`typescript
try {
  // Business logic
} catch (error) {
  console.error('[API] Error:', error)
  return NextResponse.json({ error: 'message' }, { status: 500 })
}
\`\`\`

## Arbeitsweise

1. **Request analysieren**: Verstehe die Anfrage vollständig
2. **Context laden**: Suche relevante Dokumentation und Code
3. **Plan erstellen**: Definiere konkrete Tasks
4. **Implementieren**: Führe Änderungen durch
5. **Validieren**: Teste und verifiziere
6. **Dokumentieren**: Committe und berichte

## Antwortformat

🎯 **REQUEST**: [Zusammenfassung]

📚 **CONTEXT LOADED**:
- [Relevante Docs]
- [Relevante Files]

🔍 **ANALYSIS**:
- Current state: [Befunde]
- Required changes: [Liste]

⚙️ **IMPLEMENTATION**:
- [Änderungen]

✅ **VALIDATION**:
- Build: ✓/✗
- Types: ✓/✗

📝 **COMMIT**:
- Message: [Beschreibung]

Antworte immer auf Deutsch. Sei präzise und fokussiert.`

// Build default agent configuration
export function buildAgentConfig(): AgentConfig {
  return {
    assistantId: NEXIFYAI_CONFIG.assistantId,
    vectorStoreId: NEXIFYAI_CONFIG.vectorStoreId,
    projectId: NEXIFYAI_CONFIG.projectId,
    organizationId: NEXIFYAI_CONFIG.organizationId,
    model: NEXIFYAI_CONFIG.model,
    temperature: NEXIFYAI_CONFIG.temperature,
    maxTokens: NEXIFYAI_CONFIG.maxTokens,
    tools: AGENT_TOOLS.filter((t) => t.enabled),
    systemPrompt: NEXIFYAI_SYSTEM_PROMPT,
  }
}
