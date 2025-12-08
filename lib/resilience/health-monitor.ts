/**
 * Health Check Monitor für alle MCP Server
 * Zentrale Überwachung mit automatischer Degradation
 */

import { HealthCheckConfig, HealthCheckStatus, MCPHealthReport } from "./types"

export class HealthCheckMonitor {
  private checks = new Map<string, HealthCheckConfig>()
  private statuses = new Map<string, HealthCheckStatus>()
  private intervals = new Map<string, NodeJS.Timeout>()
  private lastCheckResults = new Map<string, boolean>()

  /**
   * Registriere Health-Check
   */
  register(config: HealthCheckConfig): void {
    this.checks.set(config.name, config)
    this.statuses.set(config.name, {
      name: config.name,
      healthy: true,
      lastCheckedAt: new Date(),
      consecutiveFailures: 0,
      uptime: 100,
    })
  }

  /**
   * Starte kontinuierliche Health-Checks
   */
  async startMonitoring(): Promise<void> {
    for (const [name, config] of this.checks) {
      // Initial check
      await this.performCheck(name)

      // Wiederholt
      const interval = setInterval(() => {
        this.performCheck(name).catch((error) => {
          console.error(`Health check error for ${name}:`, error)
        })
      }, config.interval)

      this.intervals.set(name, interval)
    }
  }

  /**
   * Stoppe Monitoring
   */
  stopMonitoring(): void {
    for (const interval of this.intervals.values()) {
      clearInterval(interval)
    }
    this.intervals.clear()
  }

  /**
   * Führe einzelnen Check aus
   */
  async performCheck(name: string): Promise<boolean> {
    const config = this.checks.get(name)
    if (!config) return false

    const status = this.statuses.get(name)!
    const startTime = Date.now()

    try {
      // Nutze Check-Funktion ODER Endpoint
      const healthy = await this.executeCheck(config)

      const responseTime = Date.now() - startTime

      // Update Status
      status.healthy = healthy
      status.lastCheckedAt = new Date()
      status.responseTimeMs = responseTime
      status.consecutiveFailures = 0
      status.error = undefined

      this.lastCheckResults.set(name, true)
      this.updateUptime(name, true)

      return true
    } catch (error) {
      const responseTime = Date.now() - startTime

      status.healthy = false
      status.lastCheckedAt = new Date()
      status.responseTimeMs = responseTime
      status.consecutiveFailures += 1
      status.error = String(error)

      this.lastCheckResults.set(name, false)
      this.updateUptime(name, false)

      return false
    }
  }

  /**
   * Führe einzelnen Check aus (mit Timeout)
   */
  private async executeCheck(config: HealthCheckConfig): Promise<boolean> {
    return Promise.race([
      this.doCheck(config),
      new Promise<boolean>((_, reject) =>
        setTimeout(() => reject(new Error("Health check timeout")), config.timeout)
      ),
    ])
  }

  /**
   * Eigentliche Check-Logik
   */
  private async doCheck(config: HealthCheckConfig): Promise<boolean> {
    // Benutzerdefinierte Check-Funktion
    if (config.checkFn) {
      return config.checkFn()
    }

    // HTTP Endpoint Check
    if (config.endpoint) {
      const response = await fetch(config.endpoint, {
        method: "GET",
        headers: config.headers || {},
        signal: AbortSignal.timeout(config.timeout),
      })

      const expectedStatus = config.expectedStatus || 200
      const expectedStatuses = Array.isArray(expectedStatus)
        ? expectedStatus
        : [expectedStatus]

      return expectedStatuses.includes(response.status)
    }

    // Fallback
    return config.fallbackValue ?? true
  }

  /**
   * Uptime tracking (vereinfacht: letzte 100 Checks)
   */
  private updateUptime(name: string, success: boolean): void {
    const status = this.statuses.get(name)!
    const maxHistory = 100

    if (!("checkHistory" in status)) {
      ;(status as any).checkHistory = []
    }

    const history = (status as any).checkHistory
    history.push(success)

    if (history.length > maxHistory) {
      history.shift()
    }

    const successes = history.filter((v: boolean) => v).length
    status.uptime = (successes / history.length) * 100
  }

  /**
   * Status aller Checks abrufen
   */
  getStatus(name?: string): HealthCheckStatus | Record<string, HealthCheckStatus> {
    if (name) {
      return this.statuses.get(name) || { name, healthy: false, lastCheckedAt: new Date(), consecutiveFailures: 0, uptime: 0 }
    }
    return Object.fromEntries(this.statuses)
  }

  /**
   * Ist spezifischer Service gesund?
   */
  isHealthy(name: string): boolean {
    return this.statuses.get(name)?.healthy ?? false
  }

  /**
   * Alle Services gesund?
   */
  isAllHealthy(): boolean {
    for (const status of this.statuses.values()) {
      if (!status.healthy) return false
    }
    return true
  }

  /**
   * Gefährdete Services (>50% Fehlerquote)
   */
  getDegradedServices(): string[] {
    const degraded: string[] = []
    for (const [name, status] of this.statuses) {
      if (status.uptime < 50) {
        degraded.push(name)
      }
    }
    return degraded
  }

  /**
   * Kritische Probleme (>5 Fehler in Folge)
   */
  getCriticalIssues(): string[] {
    const critical: string[] = []
    for (const [name, status] of this.statuses) {
      if (status.consecutiveFailures > 5) {
        critical.push(`${name} (${status.consecutiveFailures} failures)`)
      }
    }
    return critical
  }

  /**
   * Vollständiger Health Report
   */
  getReport(): MCPHealthReport {
    return {
      timestamp: new Date(),
      overallHealth: this.isAllHealthy(),
      servers: Object.fromEntries(this.statuses),
      circuits: {}, // Wird von CircuitBreakerRegistry gefüllt
      summary: {
        totalServers: this.statuses.size,
        healthyServers: Array.from(this.statuses.values()).filter((s) => s.healthy)
          .length,
        degradedServices: this.getDegradedServices(),
        criticalIssues: this.getCriticalIssues(),
      },
    }
  }

  /**
   * JSON Export für Logging
   */
  toJSON(): Record<string, any> {
    const report = this.getReport()
    return {
      timestamp: report.timestamp.toISOString(),
      overallHealth: report.overallHealth,
      summary: report.summary,
      servers: Object.fromEntries(
        Array.from(this.statuses.entries()).map(([name, status]) => [
          name,
          {
            healthy: status.healthy,
            uptime: status.uptime.toFixed(2) + "%",
            responseTimeMs: status.responseTimeMs,
            consecutiveFailures: status.consecutiveFailures,
          },
        ])
      ),
    }
  }
}

/**
 * Globale Monitoring-Instanz
 */
export const globalHealthMonitor = new HealthCheckMonitor()
