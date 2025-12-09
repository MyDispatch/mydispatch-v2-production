/**
 * NeXifyAI Vector Store Sync
 * Handles synchronization of project documentation with OpenAI Vector Store
 * Note: Uses Files API for v6 compatibility
 */

import * as fs from 'fs'
import * as path from 'path'
import { getOpenAIClient, uploadToVectorStore, getVectorStoreSyncStatus } from './client'

// Files to sync with vector store
const SYNC_PATTERNS = [
  'docs/*.md',
  'docs/**/*.md',
  '.github/copilot-instructions.md',
  '.github/instructions/*.md',
  'MyDispatch-Systembeschreibung.md',
  'README.md',
  'middleware.ts',
  'lib/supabase/*.ts',
]

// File extensions to process
const ALLOWED_EXTENSIONS = ['.md', '.ts', '.tsx', '.json']

/**
 * Get all files matching sync patterns
 */
export function getFilesToSync(rootDir: string): string[] {
  const files: string[] = []

  const walkDir = (dir: string, patterns: string[]) => {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true })

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        const relativePath = path.relative(rootDir, fullPath)

        // Skip node_modules and .next
        if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') {
          continue
        }

        if (entry.isDirectory()) {
          walkDir(fullPath, patterns)
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name)
          if (ALLOWED_EXTENSIONS.includes(ext)) {
            // Check if matches any pattern
            for (const pattern of patterns) {
              if (matchesPattern(relativePath, pattern)) {
                files.push(fullPath)
                break
              }
            }
          }
        }
      }
    } catch {
      // Skip directories we can't read
    }
  }

  walkDir(rootDir, SYNC_PATTERNS)
  return files
}

/**
 * Simple glob pattern matching
 */
function matchesPattern(filePath: string, pattern: string): boolean {
  // Normalize paths
  const normalizedPath = filePath.replace(/\\/g, '/')
  const normalizedPattern = pattern.replace(/\\/g, '/')

  // Handle ** (match any directory depth)
  if (normalizedPattern.includes('**')) {
    const parts = normalizedPattern.split('**')
    const prefix = parts[0]
    const suffix = parts[1] || ''

    return normalizedPath.startsWith(prefix) && normalizedPath.endsWith(suffix.replace('/', ''))
  }

  // Handle * (match single segment)
  if (normalizedPattern.includes('*')) {
    const regex = new RegExp('^' + normalizedPattern.replace(/\*/g, '[^/]*') + '$')
    return regex.test(normalizedPath)
  }

  // Exact match
  return normalizedPath === normalizedPattern
}

/**
 * Read and prepare file content for vector store
 */
export function prepareFileContent(filePath: string): string {
  const content = fs.readFileSync(filePath, 'utf-8')
  const fileName = path.basename(filePath)
  const relativePath = path.relative(process.cwd(), filePath)

  // Add metadata header
  return `# File: ${fileName}
# Path: ${relativePath}
# Last Modified: ${fs.statSync(filePath).mtime.toISOString()}

${content}`
}

/**
 * Sync all files to vector store
 */
export async function syncAllFiles(
  rootDir: string,
  options?: { force?: boolean; onProgress?: (current: number, total: number, file: string) => void }
): Promise<{ synced: number; errors: string[] }> {
  const files = getFilesToSync(rootDir)
  const errors: string[] = []
  let synced = 0

  for (let i = 0; i < files.length; i++) {
    const file = files[i]

    try {
      options?.onProgress?.(i + 1, files.length, file)

      const content = prepareFileContent(file)
      await uploadToVectorStore(file, content)
      synced++
    } catch (error) {
      errors.push(`${file}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }

    // Rate limiting - wait 100ms between uploads
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  return { synced, errors }
}

/**
 * Sync specific files to vector store
 */
export async function syncFiles(
  filePaths: string[]
): Promise<{ synced: number; errors: string[] }> {
  const errors: string[] = []
  let synced = 0

  for (const file of filePaths) {
    try {
      if (!fs.existsSync(file)) {
        errors.push(`${file}: File not found`)
        continue
      }

      const content = prepareFileContent(file)
      await uploadToVectorStore(file, content)
      synced++
    } catch (error) {
      errors.push(`${file}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  return { synced, errors }
}

/**
 * Get list of files in vector store
 * Note: In v6, we use the files API directly
 */
export async function listVectorStoreFiles(): Promise<
  Array<{ id: string; filename: string; bytes: number }>
> {
  const client = getOpenAIClient()

  // List all assistant files
  const files = await client.files.list({ purpose: 'assistants' })

  return files.data.map((file) => ({
    id: file.id,
    filename: file.filename,
    bytes: file.bytes,
  }))
}

/**
 * Delete file from vector store
 * Note: In v6, we delete using the files API
 */
export async function deleteFromVectorStore(fileId: string): Promise<boolean> {
  const client = getOpenAIClient()

  try {
    // OpenAI v4+ API uses 'delete' method
    await client.files.delete(fileId)
    return true
  } catch {
    return false
  }
}

/**
 * Clear all files from vector store
 */
export async function clearVectorStore(): Promise<number> {
  const files = await listVectorStoreFiles()
  let deleted = 0

  for (const file of files) {
    if (await deleteFromVectorStore(file.id)) {
      deleted++
    }
  }

  return deleted
}

/**
 * Get sync status report
 */
export async function getSyncReport(rootDir: string): Promise<string> {
  const status = await getVectorStoreSyncStatus()
  const localFiles = getFilesToSync(rootDir)

  let report = `# NeXifyAI Vector Store Sync Report\n\n`
  report += `**Generated:** ${new Date().toLocaleString('de-DE')}\n\n`

  report += `## Vector Store Status\n\n`
  report += `- Status: ${status.status}\n`
  report += `- Files Count: ${status.filesCount}\n`
  report += `- Last Sync: ${status.lastSyncAt.toLocaleString('de-DE')}\n\n`

  if (status.errors && status.errors.length > 0) {
    report += `## Errors\n\n`
    for (const error of status.errors) {
      report += `- ${error}\n`
    }
    report += '\n'
  }

  report += `## Local Files for Sync\n\n`
  report += `Total: ${localFiles.length} files\n\n`

  for (const file of localFiles.slice(0, 20)) {
    report += `- ${path.relative(rootDir, file)}\n`
  }

  if (localFiles.length > 20) {
    report += `- ... and ${localFiles.length - 20} more\n`
  }

  return report
}
