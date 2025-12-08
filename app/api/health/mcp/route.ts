/**
 * Zentral MCP Health Check Endpoint
 * Gibt detailliertes Status-Report für alle Services
 * GET /api/health/mcp
 */

import { NextResponse } from "next/server"
import { globalHealthMonitor } from "@/lib/resilience/health-monitor"
import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"
import { globalLogger } from "@/lib/logging/structured-logger"

export const dynamic = "force-dynamic"
export const revalidate = 0

/**
 * GET /api/health/mcp
 * Detaillierter Health Report für alle MCP Services
 */
export async function GET(request: Request) {
  const startTime = Date.now()

  try {
    // Health Status für alle Services
    const healthStatuses = globalHealthMonitor.getStatus()

    // Circuit Breaker Status
    const circuitStatus = CircuitBreakerRegistry.getAll()

    // Health Report
    const report = globalHealthMonitor.getReport()

    // Berechne Overall Status
    const overallHealthy = report.overallHealth
    const degradedCount = report.summary.degradedServices.length
    const criticalCount = report.summary.criticalIssues.length

    const responseData = {
      status: overallHealthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
      summary: {
        totalServices: report.summary.totalServers,
        healthyServices: report.summary.healthyServers,
        degradedServices: degradedCount,
        criticalIssues: criticalCount,
      },
      services: Object.fromEntries(
        Object.entries(healthStatuses).map(([name, status]: any) => [
          name,
          {
            status: status.healthy ? "up" : "down",
            uptime: status.uptime.toFixed(2) + "%",
            lastCheck: status.lastCheckedAt,
            responseTime: status.responseTimeMs,
            failures: status.consecutiveFailures,
          },
        ])
      ),
      circuitBreakers: circuitStatus,
      ...(degradedCount > 0 && {
        degraded: report.summary.degradedServices,
      }),
      ...(criticalCount > 0 && {
        critical: report.summary.criticalIssues,
      }),
    }

    globalLogger.info("Health check performed", {
      services: report.summary.totalServers,
      healthy: report.summary.healthyServers,
      degraded: degradedCount,
      critical: criticalCount,
    })

    return NextResponse.json(responseData, {
      status: overallHealthy ? 200 : 206, // 206 Partial Content wenn degraded
    })
  } catch (error) {
    globalLogger.error("Health check failed", error as Error)

    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        error: (error as Error).message,
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/health/mcp/trigger
 * Trigger Manual Health Check (Debugging)
 */
export async function POST(request: Request) {
  // Rate Limiting / Auth Check würde hier hin
  const secret = request.headers.get("x-admin-secret")
  if (secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()
    const serviceName = body.service

    if (serviceName) {
      // Specific service check
      const healthy = await globalHealthMonitor.performCheck(serviceName)
      return NextResponse.json({
        service: serviceName,
        healthy,
        timestamp: new Date().toISOString(),
      })
    } else {
      // All checks
      const statuses = globalHealthMonitor.getStatus()
      const checkedServices = []

      for (const [name, status] of Object.entries(statuses)) {
        await globalHealthMonitor.performCheck(name)
        checkedServices.push(name)
      }

      return NextResponse.json({
        message: "All health checks triggered",
        services: checkedServices,
        timestamp: new Date().toISOString(),
      })
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: (error as Error).message,
      },
      { status: 500 }
    )
  }
}
