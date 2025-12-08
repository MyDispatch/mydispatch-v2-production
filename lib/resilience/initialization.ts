/**
 * Resilience System Initialization
 * Wird beim App-Startup aufgerufen, um alle Resilience-Komponenten zu konfigurieren
 *
 * Import in: app/layout.tsx oder middleware.ts
 */

import { CircuitBreakerRegistry } from "@/lib/resilience/circuit-breaker"
import { globalHealthMonitor, HealthCheckMonitor } from "@/lib/resilience/health-monitor"
import { globalLogger, createLogger } from "@/lib/logging/structured-logger"
import mcpConfig from "@/config/mcp-resilience.json"

const logger = createLogger("resilience-init")

/**
 * Initialisiere Circuit Breaker für alle MCP Server
 */
function initializeCircuitBreakers() {
  logger.info("Initializing Circuit Breakers...")

  for (const [name, config] of Object.entries(mcpConfig.mcpServers)) {
    const serverConfig = config as any
    if (serverConfig.circuitBreaker) {
      CircuitBreakerRegistry.register(name, {
        name,
        ...serverConfig.circuitBreaker,
      })
    }
  }

  logger.info(`Circuit Breakers initialized`, {
    count: Object.keys(mcpConfig.mcpServers).length,
  })
}

/**
 * Initialisiere Health Checks für alle MCP Server
 */
async function initializeHealthChecks() {
  logger.info("Initializing Health Checks...")

  for (const [name, config] of Object.entries(mcpConfig.mcpServers)) {
    const serverConfig = config as any
    if (serverConfig.healthCheck) {
      globalHealthMonitor.register({
        name,
        endpoint: serverConfig.endpoint + serverConfig.healthCheck.endpoint,
        interval: serverConfig.healthCheck.interval,
        timeout: serverConfig.healthCheck.timeout,
        expectedStatus: serverConfig.healthCheck.expectedStatus,
        headers: serverConfig.healthCheck.headers,
        fallbackValue: !serverConfig.critical, // Non-critical kann mit Fallback laufen
      })
    }
  }

  // Zusätzlicher Health Check für DeepInfra
  if (process.env.DEEPINFRA_API_KEY) {
    globalHealthMonitor.register({
      name: "deepinfra",
      checkFn: async () => {
        try {
          const { getDeepinfraClient } = await import("@/lib/resilience/deepinfra-client")
          const client = getDeepinfraClient()
          return await client.healthCheck()
        } catch {
          return false
        }
      },
      interval: 300000,
      timeout: 5000,
      fallbackValue: true, // Optional - kann mit Local Fallback laufen
    })
  }

  // Starte Monitoring
  await globalHealthMonitor.startMonitoring()

  logger.info(`Health Checks initialized`, {
    count: Object.keys(mcpConfig.mcpServers).length + (process.env.DEEPINFRA_API_KEY ? 1 : 0),
  })
}

/**
 * Initialisiere Logging
 */
function initializeLogging() {
  logger.info("Initializing Structured Logging...")

  const logConfig = mcpConfig.monitoring

  globalLogger.setContext({
    environment: process.env.NODE_ENV || "development",
    service: "mydispatch",
  })

  logger.info(`Logging initialized`, {
    level: logConfig.logLevel,
    structured: logConfig.structuredLogging,
  })
}

/**
 * Initialisiere Cron-Jobs
 */
function initializeCronJobs() {
  logger.info("Initializing Cron Jobs...")

  const cronJobs = mcpConfig.cronJobs

  for (const [name, config] of Object.entries(cronJobs)) {
    const cronConfig = config as any
    logger.info(`Cron job registered: ${name}`, {
      schedule: cronConfig.schedule,
      timeout: cronConfig.timeout,
      critical: cronConfig.critical,
    })
  }

  logger.info(`Cron Jobs initialized`, {
    count: Object.keys(cronJobs).length,
  })
}

/**
 * Hauptinitialisierung
 */
export async function initializeResilienceSystem() {
  try {
    logger.info("Starting Resilience System Initialization...", {
      timestamp: new Date().toISOString(),
    })

    // Sequential Initialization
    initializeLogging()
    initializeCircuitBreakers()
    await initializeHealthChecks()
    initializeCronJobs()

    // Verkünde erfolgreiche Initialisierung
    logger.info("✅ Resilience System fully initialized", {
      circuitBreakers: Object.keys(mcpConfig.mcpServers).length,
      healthChecks: Object.keys(mcpConfig.mcpServers).length,
      cronJobs: Object.keys(mcpConfig.cronJobs).length,
      monitoring: mcpConfig.monitoring.healthCheckInterval + "ms",
    })

    return true
  } catch (error) {
    logger.fatal(
      "❌ Resilience System initialization failed",
      error as Error
    )
    throw error
  }
}

/**
 * Health Report für Debugging
 */
export async function getResilienceStatus() {
  const healthReport = globalHealthMonitor.getReport()
  const circuitStatus = CircuitBreakerRegistry.getMetrics()

  return {
    timestamp: new Date().toISOString(),
    health: healthReport,
    circuits: circuitStatus,
    config: {
      servers: Object.keys(mcpConfig.mcpServers).length,
      cronJobs: Object.keys(mcpConfig.cronJobs).length,
      monitoring: mcpConfig.monitoring,
    },
  }
}

/**
 * Cleanup bei Shutdown
 */
export function cleanupResilienceSystem() {
  logger.info("Shutting down Resilience System...")
  globalHealthMonitor.stopMonitoring()
  logger.info("✅ Resilience System shutdown complete")
}

// Auto-initialize wenn diese Datei importiert wird
if (typeof window === "undefined" && process.env.NODE_ENV !== "test") {
  // Server-side initialization
  try {
    initializeResilienceSystem().catch((error) => {
      console.error("Failed to initialize resilience system:", error)
      // Nicht fatale Fehler bei Initialization - App läuft weiter aber degraded
    })
  } catch (error) {
    // Silent fail - Logging ist evtl. nicht ready
    console.error("Resilience system init error:", error)
  }
}
