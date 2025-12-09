/**
 * NeXifyAI Vector Store Sync API Route
 *
 * POST /api/ai/nexifyai/sync
 *
 * Triggers synchronization of project documentation with the OpenAI Vector Store.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  syncAllFiles,
  syncFiles,
  getSyncReport,
  listVectorStoreFiles,
  clearVectorStore,
} from '@/lib/ai/nexifyai'

export const dynamic = 'force-dynamic'
export const maxDuration = 300 // 5 minutes for full sync

interface SyncRequest {
  action: 'sync' | 'sync-files' | 'status' | 'list' | 'clear'
  files?: string[]
  force?: boolean
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user - only master account can sync
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 })
    }

    const isMasterAccount = user.email?.toLowerCase() === 'nexify.login@gmail.com'

    if (!isMasterAccount) {
      return NextResponse.json(
        { error: 'Nur Master-Account kann Vector Store synchronisieren' },
        { status: 403 }
      )
    }

    const body: SyncRequest = await request.json()
    const { action, files, force } = body

    const rootDir = process.cwd()

    switch (action) {
      case 'sync': {
        const result = await syncAllFiles(rootDir, { force })
        return NextResponse.json({
          success: true,
          message: `${result.synced} Dateien synchronisiert`,
          synced: result.synced,
          errors: result.errors,
        })
      }

      case 'sync-files': {
        if (!files || files.length === 0) {
          return NextResponse.json({ error: 'Keine Dateien angegeben' }, { status: 400 })
        }

        const result = await syncFiles(files)
        return NextResponse.json({
          success: true,
          message: `${result.synced} Dateien synchronisiert`,
          synced: result.synced,
          errors: result.errors,
        })
      }

      case 'status': {
        const report = await getSyncReport(rootDir)
        return NextResponse.json({
          success: true,
          report,
        })
      }

      case 'list': {
        const storeFiles = await listVectorStoreFiles()
        return NextResponse.json({
          success: true,
          files: storeFiles,
          count: storeFiles.length,
        })
      }

      case 'clear': {
        const deleted = await clearVectorStore()
        return NextResponse.json({
          success: true,
          message: `${deleted} Dateien gelöscht`,
          deleted,
        })
      }

      default:
        return NextResponse.json({ error: 'Ungültige Aktion' }, { status: 400 })
    }
  } catch (error) {
    console.error('[NeXifyAI Sync] Error:', error)

    return NextResponse.json(
      {
        error: 'Fehler bei der Synchronisierung',
        details: error instanceof Error ? error.message : 'Unbekannter Fehler',
      },
      { status: 500 }
    )
  }
}

// GET - Get sync status
export async function GET() {
  try {
    const rootDir = process.cwd()
    const report = await getSyncReport(rootDir)

    return NextResponse.json({
      success: true,
      report,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[NeXifyAI Sync] Status Error:', error)

    return NextResponse.json({ error: 'Fehler beim Abrufen des Sync-Status' }, { status: 500 })
  }
}
