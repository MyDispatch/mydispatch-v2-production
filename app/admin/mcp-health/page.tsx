"use client"

/**
 * MCP Health Check Dashboard
 * Echtzeit-Überwachung aller MCP Services
 * Zugriff: /admin/mcp-health
 */

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, XCircle, RefreshCw } from "lucide-react"

interface ServiceStatus {
  status: "up" | "down" | "degraded"
  uptime: string
  lastCheck: string
  responseTime?: number
  failures: number
}

interface HealthCheckResponse {
  status: "healthy" | "degraded" | "error"
  timestamp: string
  summary: {
    totalServices: number
    healthyServices: number
    degradedServices: number
    criticalIssues: number
  }
  services: Record<string, ServiceStatus>
  degraded?: string[]
  critical?: string[]
}

export default function MCPHealthDashboard() {
  const [health, setHealth] = useState<HealthCheckResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchHealth = async () => {
    try {
      const response = await fetch("/api/health/mcp")
      const data = await response.json()
      setHealth(data)
      setLastUpdate(new Date())
    } catch (error) {
      console.error("Failed to fetch health status:", error)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchHealth()
  }, [])

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      fetchHealth()
    }, 30000) // Alle 30 Sekunden

    return () => clearInterval(interval)
  }, [autoRefresh])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Laden...</p>
        </div>
      </div>
    )
  }

  if (!health) {
    return (
      <div className="p-6 text-center text-red-600">
        Health Check konnte nicht geladen werden
      </div>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "up":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case "down":
        return <XCircle className="w-5 h-5 text-red-500" />
      case "degraded":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "up":
        return "border-l-green-500"
      case "down":
        return "border-l-red-500"
      case "degraded":
        return "border-l-yellow-500"
      default:
        return "border-l-gray-500"
    }
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">MCP Services Health</h1>
        <p className="text-gray-600">
          Echtzeit-Status aller Microservice-Plattformen
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {health.summary.totalServices}
              </div>
              <p className="text-sm text-gray-600">Total Services</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {health.summary.healthyServices}
              </div>
              <p className="text-sm text-gray-600">Healthy</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={
            health.summary.degradedServices > 0 ? "bg-yellow-50" : ""
          }
        >
          <CardContent className="pt-6">
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                health.summary.degradedServices > 0
                  ? "text-yellow-600"
                  : "text-gray-600"
              }`}>
                {health.summary.degradedServices}
              </div>
              <p className="text-sm text-gray-600">Degraded</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={
            health.summary.criticalIssues > 0 ? "bg-red-50" : ""
          }
        >
          <CardContent className="pt-6">
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                health.summary.criticalIssues > 0
                  ? "text-red-600"
                  : "text-gray-600"
              }`}>
                {health.summary.criticalIssues}
              </div>
              <p className="text-sm text-gray-600">Critical</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Status */}
      <Card className="mb-8 border-l-4 border-l-blue-500">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Overall Status</h3>
              <p className="text-sm text-gray-600">
                {health.status === "healthy"
                  ? "Alle Services funktionieren normal"
                  : health.status === "degraded"
                  ? "Einige Services sind beeinträchtigt"
                  : "Fehler beim Abrufen des Status"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">
                Aktualisiert:{" "}
                {new Date(health.timestamp).toLocaleTimeString("de-DE")}
              </p>
              {lastUpdate && (
                <p className="text-xs text-gray-500">
                  Vor{" "}
                  {Math.round((Date.now() - lastUpdate.getTime()) / 1000)}s
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Service Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(health.services).map(([name, status]) => (
              <div
                key={name}
                className={`flex items-center justify-between p-4 border-l-4 rounded ${getStatusColor(
                  status.status
                )} bg-gray-50`}
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(status.status)}
                  <div>
                    <h4 className="font-semibold">{name}</h4>
                    <div className="grid grid-cols-3 gap-4 text-xs text-gray-600 mt-1">
                      <p>Uptime: {status.uptime}</p>
                      {status.responseTime && (
                        <p>Response: {status.responseTime}ms</p>
                      )}
                      {status.failures > 0 && (
                        <p className="text-red-600">
                          Failures: {status.failures}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {new Date(status.lastCheck).toLocaleTimeString("de-DE")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Degraded Services */}
      {health.degraded && health.degraded.length > 0 && (
        <Card className="mb-8 border-l-4 border-l-yellow-500 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-700">
              ⚠️ Degraded Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {health.degraded.map((service) => (
                <li key={service} className="text-yellow-700">
                  {service}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Critical Issues */}
      {health.critical && health.critical.length > 0 && (
        <Card className="mb-8 border-l-4 border-l-red-500 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">🚨 Critical Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {health.critical.map((issue) => (
                <li key={issue} className="text-red-700">
                  {issue}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Controls */}
      <div className="flex gap-4">
        <Button
          onClick={() => {
            setLoading(true)
            fetchHealth()
          }}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>

        <Button
          onClick={() => setAutoRefresh(!autoRefresh)}
          variant={autoRefresh ? "default" : "outline"}
        >
          {autoRefresh ? "Auto-Refresh ON" : "Auto-Refresh OFF"}
        </Button>
      </div>
    </div>
  )
}
