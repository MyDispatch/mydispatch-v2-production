/**
 * NeXifyAI Chat API Route
 *
 * POST /api/ai/nexifyai/chat
 *
 * Handles chat messages for the NeXifyAI autonomous agent.
 * Supports task creation, execution, and autonomous development operations.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  chat,
  getSessionSummary,
  // initializeSession, // Reserved for future use
  runTask,
  getLearningReport,
} from '@/lib/ai/nexifyai'

export const dynamic = 'force-dynamic'
export const maxDuration = 120 // 2 minutes for long-running agent operations

interface ChatRequest {
  message: string
  action?: 'chat' | 'task' | 'status' | 'learning'
  taskTitle?: string
  taskDescription?: string
  taskPriority?: 'low' | 'medium' | 'high' | 'critical'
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

    // Check if user is admin/master account
    const isMasterAccount = user.email?.toLowerCase() === 'nexify.login@gmail.com'

    if (!isMasterAccount) {
      // Check user role for NeXifyAI access
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin' && profile?.role !== 'owner') {
        return NextResponse.json({ error: 'Keine Berechtigung für NeXifyAI' }, { status: 403 })
      }
    }

    // Parse request body
    const body: ChatRequest = await request.json()
    const { message, action = 'chat', taskTitle, taskDescription, taskPriority } = body

    if (!message && action === 'chat') {
      return NextResponse.json({ error: 'Nachricht erforderlich' }, { status: 400 })
    }

    let response: string
    let data: Record<string, unknown> = {}

    switch (action) {
      case 'status':
        response = getSessionSummary()
        break

      case 'learning':
        response = getLearningReport()
        break

      case 'task':
        if (!taskTitle || !taskDescription) {
          return NextResponse.json(
            { error: 'Task-Titel und -Beschreibung erforderlich' },
            { status: 400 }
          )
        }

        const taskResult = await runTask(taskTitle, taskDescription, {
          priority: taskPriority,
        })

        response = taskResult.summary
        data = {
          taskResult: {
            success: taskResult.success,
            filesModified: taskResult.filesModified,
            linesChanged: taskResult.linesChanged,
            errors: taskResult.errors,
          },
        }
        break

      case 'chat':
      default:
        response = await chat(message)
        break
    }

    return NextResponse.json({
      success: true,
      response,
      ...data,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[NeXifyAI] Error:', error)

    return NextResponse.json(
      {
        error: 'Fehler bei der Verarbeitung',
        details: error instanceof Error ? error.message : 'Unbekannter Fehler',
      },
      { status: 500 }
    )
  }
}

// GET - Get session status
export async function GET() {
  try {
    const summary = getSessionSummary()

    return NextResponse.json({
      success: true,
      summary,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[NeXifyAI] Status Error:', error)

    return NextResponse.json({ error: 'Fehler beim Abrufen des Status' }, { status: 500 })
  }
}
