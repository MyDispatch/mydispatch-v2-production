/**
 * HEALTH CHECK API
 * ================
 * Endpoint: /api/health
 *
 * Prüft die Gesundheit aller kritischen Systeme
 */

import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy"
  timestamp: string
  version: string
  checks: {
    database: { status: string; latency?: number }
    environment: { status: string; missing?: string[] }
    stripe: { status: string; mode?: string }
  }
}

export async function GET() {
  // Zeitmessung erfolgt individuell pro Check

  const health: HealthStatus = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "2.0.1",
    checks: {
      database: { status: "unknown" },
      environment: { status: "unknown" },
      stripe: { status: "unknown" }
    }
  }

  // 1. Database Check
  try {
    const dbStart = Date.now()
    const supabase = await createClient()
    const { error } = await supabase.from("profiles").select("id").limit(1)
    const dbLatency = Date.now() - dbStart

    if (error) {
      health.checks.database = { status: "unhealthy", latency: dbLatency }
      health.status = "degraded"
    } else {
      health.checks.database = { status: "healthy", latency: dbLatency }
    }
  } catch (error) {
    health.checks.database = { status: "unhealthy" }
    health.status = "unhealthy"
  }

  // 2. Environment Check
  const requiredEnvVars = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  ]
  const missingVars = requiredEnvVars.filter(v => !process.env[v])

  if (missingVars.length > 0) {
    health.checks.environment = { status: "degraded", missing: missingVars }
    health.status = "degraded"
  } else {
    health.checks.environment = { status: "healthy" }
  }

  // 3. Stripe Check
  const stripeKey = process.env.STRIPE_SECRET_KEY
  if (stripeKey) {
    const isLive = stripeKey.startsWith("sk_live_")
    health.checks.stripe = {
      status: "healthy",
      mode: isLive ? "live" : "test"
    }
  } else {
    health.checks.stripe = { status: "not_configured" }
  }

  // Response mit korrektem Status-Code
  const statusCode = health.status === "healthy" ? 200 :
                     health.status === "degraded" ? 200 : 503

  return NextResponse.json(health, { status: statusCode })
}
