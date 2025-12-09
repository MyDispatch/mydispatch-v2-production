/**
 * NeXifyAI OpenAI Client
 * Handles all OpenAI API interactions for the autonomous agent
 * Compatible with OpenAI SDK v6.x
 */

import OpenAI from 'openai'
import { NEXIFYAI_CONFIG } from './config'
import type { ChatMessage, VectorSearchResult, VectorStoreSyncStatus } from './types'

// Initialize OpenAI client
let openaiClient: OpenAI | null = null

export function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    if (!NEXIFYAI_CONFIG.apiKey) {
      throw new Error('OPENAI_API_KEY is not configured')
    }

    openaiClient = new OpenAI({
      apiKey: NEXIFYAI_CONFIG.apiKey,
      organization: NEXIFYAI_CONFIG.organizationId,
      project: NEXIFYAI_CONFIG.projectId,
    })
  }
  return openaiClient
}

/**
 * Create a new thread for conversation
 */
export async function createThread(): Promise<string> {
  const client = getOpenAIClient()
  const thread = await client.beta.threads.create()
  return thread.id
}

/**
 * Add a message to a thread
 */
export async function addMessage(
  threadId: string,
  content: string,
  role: 'user' | 'assistant' = 'user'
): Promise<ChatMessage> {
  const client = getOpenAIClient()

  const message = await client.beta.threads.messages.create(threadId, {
    role,
    content,
  })

  return {
    id: message.id,
    role: message.role,
    content:
      typeof message.content[0] === 'object' && 'text' in message.content[0]
        ? message.content[0].text.value
        : '',
    timestamp: new Date(message.created_at * 1000),
  }
}

/**
 * Run the assistant on a thread
 */
export async function runAssistant(threadId: string, instructions?: string): Promise<string> {
  const client = getOpenAIClient()

  const run = await client.beta.threads.runs.create(threadId, {
    assistant_id: NEXIFYAI_CONFIG.assistantId,
    additional_instructions: instructions,
  })

  return run.id
}

/**
 * Poll for run completion
 */
export async function waitForRunCompletion(
  threadId: string,
  runId: string,
  onToolCall?: (
    toolCalls: OpenAI.Beta.Threads.Runs.RequiredActionFunctionToolCall[]
  ) => Promise<Record<string, string>>
): Promise<OpenAI.Beta.Threads.Runs.Run> {
  const client = getOpenAIClient()
  const startTime = Date.now()

  while (Date.now() - startTime < NEXIFYAI_CONFIG.timeoutMs) {
    // Use the correct v6 API signature - retrieve(runId, { thread_id })
    const run = await client.beta.threads.runs.retrieve(runId, { thread_id: threadId })

    switch (run.status) {
      case 'completed':
        return run

      case 'failed':
        throw new Error(`Run failed: ${run.last_error?.message || 'Unknown error'}`)

      case 'cancelled':
        throw new Error('Run was cancelled')

      case 'expired':
        throw new Error('Run expired')

      case 'requires_action':
        if (run.required_action?.type === 'submit_tool_outputs' && onToolCall) {
          const toolCalls = run.required_action.submit_tool_outputs.tool_calls
          const results = await onToolCall(toolCalls)

          const toolOutputs = toolCalls.map((tc) => ({
            tool_call_id: tc.id,
            output: results[tc.id] || 'Tool execution completed',
          }))

          // v6 API: submitToolOutputs(runId, { thread_id, tool_outputs })
          await client.beta.threads.runs.submitToolOutputs(runId, {
            thread_id: threadId,
            tool_outputs: toolOutputs,
          })
        }
        break

      case 'queued':
      case 'in_progress':
      default:
        // Continue polling
        break
    }

    await new Promise((resolve) => setTimeout(resolve, NEXIFYAI_CONFIG.pollIntervalMs))
  }

  throw new Error('Run timed out')
}

/**
 * Get messages from a thread
 */
export async function getThreadMessages(
  threadId: string,
  limit: number = 100
): Promise<ChatMessage[]> {
  const client = getOpenAIClient()

  const messages = await client.beta.threads.messages.list(threadId, {
    limit,
    order: 'asc',
  })

  return messages.data.map((m) => ({
    id: m.id,
    role: m.role,
    content:
      typeof m.content[0] === 'object' && 'text' in m.content[0] ? m.content[0].text.value : '',
    timestamp: new Date(m.created_at * 1000),
  }))
}

/**
 * Search the vector store using the assistant
 * Note: In v6, we use the assistant's pre-configured vector store
 */
export async function searchVectorStore(
  query: string,
  _topK: number = 5
): Promise<VectorSearchResult[]> {
  const client = getOpenAIClient()

  // Create a temporary thread
  const thread = await client.beta.threads.create()

  // Add query as message
  await client.beta.threads.messages.create(thread.id, {
    role: 'user',
    content: `Suche in der Dokumentation nach: ${query}`,
  })

  // Run with file search tool enabled on the assistant
  const run = await client.beta.threads.runs.create(thread.id, {
    assistant_id: NEXIFYAI_CONFIG.assistantId,
    tools: [{ type: 'file_search' }],
  })

  // Wait for completion
  await waitForRunCompletion(thread.id, run.id)

  // Get messages with annotations
  const messages = await client.beta.threads.messages.list(thread.id, { limit: 1, order: 'desc' })

  const results: VectorSearchResult[] = []
  const message = messages.data[0]

  if (message && message.content[0]?.type === 'text') {
    const textContent = message.content[0] as OpenAI.Beta.Threads.Messages.TextContentBlock
    const annotations = textContent.text.annotations || []

    for (const annotation of annotations) {
      if (annotation.type === 'file_citation') {
        results.push({
          id: annotation.file_citation.file_id,
          content: textContent.text.value,
          score: 1.0,
          metadata: {
            source: annotation.file_citation.file_id,
            type: 'file_citation',
          },
        })
      }
    }
  }

  // Clean up temporary thread using delete method
  try {
    await client.beta.threads.delete(thread.id)
  } catch {
    // Ignore cleanup errors
  }

  return results
}

/**
 * Upload file to vector store
 * Note: Vector store operations in v6 use different API
 */
export async function uploadToVectorStore(_filePath: string, content: string): Promise<string> {
  const client = getOpenAIClient()

  // Create file using the v6 API with Buffer
  const blob = new Blob([content], { type: 'text/plain' })
  const file = new File([blob], 'document.txt', { type: 'text/plain' })

  const uploadedFile = await client.files.create({
    file: file,
    purpose: 'assistants',
  })

  return uploadedFile.id
}

/**
 * Get vector store sync status
 * Note: Returns approximate status based on file operations
 */
export async function getVectorStoreSyncStatus(): Promise<VectorStoreSyncStatus> {
  try {
    const client = getOpenAIClient()

    // List files associated with the assistant
    const files = await client.files.list({ purpose: 'assistants' })

    return {
      lastSyncAt: new Date(),
      filesCount: files.data.length,
      chunksCount: files.data.reduce((acc, f) => acc + f.bytes, 0),
      status: 'synced',
    }
  } catch (error) {
    return {
      lastSyncAt: new Date(),
      filesCount: 0,
      chunksCount: 0,
      status: 'error',
      errors: [error instanceof Error ? error.message : 'Unknown error'],
    }
  }
}

/**
 * Update assistant configuration
 */
export async function updateAssistant(
  instructions?: string,
  tools?: OpenAI.Beta.Assistants.AssistantTool[]
): Promise<void> {
  const client = getOpenAIClient()

  await client.beta.assistants.update(NEXIFYAI_CONFIG.assistantId, {
    ...(instructions && { instructions }),
    ...(tools && { tools }),
  })
}

/**
 * Delete a thread
 */
export async function deleteThread(threadId: string): Promise<void> {
  const client = getOpenAIClient()
  try {
    await client.beta.threads.delete(threadId)
  } catch {
    // Ignore deletion errors
  }
}
