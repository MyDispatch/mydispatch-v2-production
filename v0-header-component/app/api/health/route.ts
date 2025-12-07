/**
 * MYDISPATCH HEALTH CHECK API
 * ===========================
 * Endpoint: GET /api/health
 *
 * Prüft den Status aller verbundenen Dienste
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface ServiceStatus {
  name: string
  status: 'ok' | 'error' | 'degraded'
  latency?: number
  message?: string
}

interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  version: string
  environment: string
  services: ServiceStatus[]
  uptime: number
}

const startTime = Date.now()

export async function GET(): Promise<NextResponse<HealthResponse>> {
  const services: ServiceStatus[] = []

  // 1. Check Supabase Database
  const supabaseStatus = await checkSupabase()
  services.push(supabaseStatus)

  // 2. Check Environment Variables
  const envStatus = checkEnvironment()
  services.push(envStatus)

  // 3. Check Stripe (if configured)
  const stripeStatus = checkStripe()
  services.push(stripeStatus)

  // Calculate overall status
  const errorCount = services.filter(s => s.status === 'error').length
  const degradedCount = services.filter(s => s.status === 'degraded').length

  let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy'
  if (errorCount > 0) {
    overallStatus = 'unhealthy'
  } else if (degradedCount > 0) {
    overallStatus = 'degraded'
  }

  const response: HealthResponse = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '2.0.1',
    environment: process.env.NODE_ENV || 'development',
    services,
    uptime: Math.floor((Date.now() - startTime) / 1000)
  }

  const httpStatus = overallStatus === 'unhealthy' ? 503 : 200

  return NextResponse.json(response, { status: httpStatus })
}

async function checkSupabase(): Promise<ServiceStatus> {
  const start = Date.now()

  try {
    const supabase = await createClient()

    // Simple query to check connection
    const { error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)

    const latency = Date.now() - start

    if (error) {
      return {
        name: 'Supabase Database',
        status: 'error',
        latency,
        message: error.message
      }
    }

    return {
      name: 'Supabase Database',
      status: 'ok',
      latency
    }
  } catch (error) {
    return {
      name: 'Supabase Database',
      status: 'error',
      message: error instanceof Error ? error.message : 'Connection failed'
    }
  }
}

function checkEnvironment(): ServiceStatus {
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY'
  ]

  const missingVars = requiredVars.filter(v => !process.env[v])

  if (missingVars.length > 0) {
    return {
      name: 'Environment',
      status: 'error',
      message: `Missing: ${missingVars.join(', ')}`
    }
  }

  // Check optional but important vars
  const optionalVars = [
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'RESEND_API_KEY'
  ]

  const missingOptional = optionalVars.filter(v => !process.env[v])

  if (missingOptional.length > 0) {
    return {
      name: 'Environment',
      status: 'degraded',
      message: `Optional missing: ${missingOptional.join(', ')}`
    }
  }

  return {
    name: 'Environment',
    status: 'ok'
  }
}

function checkStripe(): ServiceStatus {
  const hasStripeKey = !!process.env.STRIPE_SECRET_KEY
  const hasWebhookSecret = !!process.env.STRIPE_WEBHOOK_SECRET

  if (!hasStripeKey) {
    return {
      name: 'Stripe Payments',
      status: 'degraded',
      message: 'Stripe not configured'
    }
  }

  if (!hasWebhookSecret) {
    return {
      name: 'Stripe Payments',
      status: 'degraded',
      message: 'Webhook secret missing'
    }
  }

  return {
    name: 'Stripe Payments',
    status: 'ok'
  }
}
