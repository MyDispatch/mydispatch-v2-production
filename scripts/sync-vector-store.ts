/**
 * Vector Store Sync Script
 * Synchronisiert alle MyDispatch Dokumentationen mit dem OpenAI Vector Store
 */

import OpenAI from 'openai'
import * as fs from 'fs'
import * as path from 'path'

const VECTOR_STORE_ID = 'vs_69382330fae481919429750c2fa90e4c'
const ASSISTANT_ID = 'asst_q9v3fPTIvfACHNx04aJDS2PB'

// Dateien die synchronisiert werden sollen
const SYNC_FILES = [
  // Kritische Dokumentationen
  '.github/copilot-instructions.md',
  '.github/instructions/snyk_rules.instructions.md',
  'docs/ARCHITECTURE_MASTER.md',
  'docs/DATABASE_SCHEMA.md',
  'docs/API_EDGE_FUNCTIONS.md',
  'docs/COMPONENT_PATTERNS.md',
  'docs/SUPABASE_RLS_POLICIES.md',

  // Wichtige Dokumentationen
  'docs/DEPENDENCY_MAPPING.md',
  'docs/REALTIME_PATTERNS.md',
  'docs/STRIPE_INTEGRATION.md',
  'docs/MCP_SERVER.md',
  'docs/SYSTEM_REQUIREMENTS_PROFILE.md',
  'docs/INDEX.md',

  // Projekt-Dokumentationen
  'MyDispatch-Systembeschreibung.md',
  'README.md',
  'middleware.ts',

  // Weitere Docs
  'docs/JWT_KEYS_INDEX.md',
  'docs/MCP_SERVERS_CONFIGURATION.md',
  'docs/QUALITY_ASSURANCE.md',
  'docs/GO_LIVE_REPORT.md',
  'docs/SUPABASE_EMAIL_TEMPLATES.md',
  'docs/ADVANCED_DEPENDENCY_DIAGRAMS.md',
]

async function syncVectorStore() {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    console.error('❌ OPENAI_API_KEY nicht gesetzt')
    process.exit(1)
  }

  const client = new OpenAI({ apiKey })
  const projectRoot = path.resolve(__dirname, '..')

  console.log('🔄 Starting Vector Store Sync...')
  console.log(`📦 Vector Store: ${VECTOR_STORE_ID}`)
  console.log(`🤖 Assistant: ${ASSISTANT_ID}\n`)

  // Existing files im Vector Store abrufen
  const existingFiles = await client.vectorStores.files.list(VECTOR_STORE_ID)
  console.log(`📂 Existierende Dateien im Vector Store: ${existingFiles.data.length}\n`)

  let uploaded = 0
  let skipped = 0
  let errors = 0

  for (const relPath of SYNC_FILES) {
    const fullPath = path.join(projectRoot, relPath)

    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  Datei nicht gefunden: ${relPath}`)
      skipped++
      continue
    }

    try {
      const content = fs.readFileSync(fullPath, 'utf-8')
      const filename = path.basename(relPath)

      // Upload file to OpenAI
      const file = await client.files.create({
        file: new File([content], filename, { type: 'text/plain' }),
        purpose: 'assistants',
      })

      // Add to vector store
      await client.vectorStores.files.create(VECTOR_STORE_ID, {
        file_id: file.id,
      })

      console.log(`✅ Hochgeladen: ${relPath} (${file.id})`)
      uploaded++
    } catch (error) {
      console.error(`❌ Fehler bei ${relPath}:`, error)
      errors++
    }
  }

  console.log('\n📊 Sync-Zusammenfassung:')
  console.log(`   ✅ Hochgeladen: ${uploaded}`)
  console.log(`   ⚠️  Übersprungen: ${skipped}`)
  console.log(`   ❌ Fehler: ${errors}`)

  // Update vector store status
  const vsStatus = await client.vectorStores.retrieve(VECTOR_STORE_ID)
  console.log(`\n📦 Vector Store Status: ${vsStatus.status}`)
  console.log(`   📁 Dateien: ${vsStatus.file_counts.completed}/${vsStatus.file_counts.total}`)
  console.log(`   💾 Größe: ${(vsStatus.usage_bytes / 1024 / 1024).toFixed(2)} MB`)
}

syncVectorStore().catch(console.error)
