import { NextResponse } from "next/server"
import { BaseCronHandler, createCronResponse, createCronErrorResponse } from "@/lib/cron/base-cron-handler"
import { globalHealthMonitor } from "@/lib/resilience/health-monitor"
import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"

/**
 * Bot Monitor Cron Job - Alle 2 Stunden
 * Health-Checks für alle Bots & MCP Services
 */
class BotMonitorCronHandler extends BaseCronHandler {
  protected async execute(): Promise<any> {
    // 1. Health-Checks durchführen
    const healthReport = globalHealthMonitor.getReport()

    // 2. Circuit Breaker Status abrufen
    const circuitStatus = CircuitBreakerRegistry.getAll()

    // 3. BotMonitor Checks
    const { BotMonitor } = await import("@/lib/cicd/bot-monitor")
    const monitor = new BotMonitor()
    const botHealthChecks = await monitor.performAllHealthChecks()
    const botMetrics = await monitor.getMetrics()

    return {
      healthReport,
      circuitStatus,
      botHealthChecks,
      botMetrics,
      timestamp: new Date().toISOString(),
    }
  }
}

// Vercel Cron Auth Middleware
function validateCronAuth(request: Request): boolean {
  const authHeader = request.headers.get("authorization")
  const vercelCronHeader = request.headers.get("x-vercel-cron")
  const expectedSecret = process.env.CRON_SECRET

  const isVercelCron = vercelCronHeader === "1"
  return isVercelCron || (expectedSecret && authHeader === `Bearer ${expectedSecret}`)
}

export async function GET(request: Request) {
  // Auth Check
  if (!validateCronAuth(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const handler = new BotMonitorCronHandler({
      name: "bot-monitor",
      maxRetries: 2,
      timeoutMs: 50000,
      notifyOnError: true,
      notifyOnSuccess: false,
      criticalJob: false,
    })

    const result = await handler.executeWithRecovery()

    return NextResponse.json(
      createCronResponse(result),
      { status: result.success ? 200 : 500 }
    )
  } catch (error) {
    return NextResponse.json(
      createCronErrorResponse("bot-monitor", error as Error, 500),
      { status: 500 }
    )
  }
}
