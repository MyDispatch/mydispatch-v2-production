/**
 * STATUS UTILITIES
 * ================
 * Zentralisierte Status-Definitionen und Farbgebung
 * Verwendet für alle Status-Badges im System
 */

export type StatusType =
  | "pending" | "confirmed" | "in_progress" | "completed" | "cancelled"
  | "scheduled" | "active" | "break" | "inactive"
  | "draft" | "sent" | "accepted" | "rejected" | "expired"
  | "paid" | "overdue" | "partial"
  | "open" | "closed" | "resolved"
  | "available" | "unavailable" | "maintenance"

export interface StatusConfig {
  label: string
  color: string
  bgClass: string
  textClass: string
}

/**
 * Status-Konfigurationen für verschiedene Kontexte
 */
export const statusConfigs: Record<string, StatusConfig> = {
  // Buchungen
  pending: {
    label: "Ausstehend",
    color: "#f59e0b",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-800 dark:text-yellow-200",
  },
  confirmed: {
    label: "Bestätigt",
    color: "#3b82f6",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
    textClass: "text-blue-800 dark:text-blue-200",
  },
  in_progress: {
    label: "In Bearbeitung",
    color: "#8b5cf6",
    bgClass: "bg-purple-100 dark:bg-purple-900/30",
    textClass: "text-purple-800 dark:text-purple-200",
  },
  completed: {
    label: "Abgeschlossen",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },
  cancelled: {
    label: "Storniert",
    color: "#ef4444",
    bgClass: "bg-red-100 dark:bg-red-900/30",
    textClass: "text-red-800 dark:text-red-200",
  },

  // Schichten
  scheduled: {
    label: "Geplant",
    color: "#3b82f6",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
    textClass: "text-blue-800 dark:text-blue-200",
  },
  active: {
    label: "Aktiv",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },
  break: {
    label: "Pause",
    color: "#f59e0b",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-800 dark:text-yellow-200",
  },
  inactive: {
    label: "Inaktiv",
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  },

  // Angebote/Rechnungen
  draft: {
    label: "Entwurf",
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  },
  sent: {
    label: "Versendet",
    color: "#3b82f6",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
    textClass: "text-blue-800 dark:text-blue-200",
  },
  accepted: {
    label: "Angenommen",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },
  rejected: {
    label: "Abgelehnt",
    color: "#ef4444",
    bgClass: "bg-red-100 dark:bg-red-900/30",
    textClass: "text-red-800 dark:text-red-200",
  },
  expired: {
    label: "Abgelaufen",
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  },

  // Zahlungen
  paid: {
    label: "Bezahlt",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },
  overdue: {
    label: "Überfällig",
    color: "#ef4444",
    bgClass: "bg-red-100 dark:bg-red-900/30",
    textClass: "text-red-800 dark:text-red-200",
  },
  partial: {
    label: "Teilweise bezahlt",
    color: "#f59e0b",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-800 dark:text-yellow-200",
  },

  // Tickets/Support
  open: {
    label: "Offen",
    color: "#f59e0b",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-800 dark:text-yellow-200",
  },
  closed: {
    label: "Geschlossen",
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  },
  resolved: {
    label: "Gelöst",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },

  // Fahrzeuge/Fahrer
  available: {
    label: "Verfügbar",
    color: "#22c55e",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-800 dark:text-green-200",
  },
  unavailable: {
    label: "Nicht verfügbar",
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  },
  maintenance: {
    label: "In Wartung",
    color: "#f59e0b",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-800 dark:text-yellow-200",
  },
}

/**
 * Hole Status-Konfiguration
 */
export function getStatusConfig(status: string): StatusConfig {
  return statusConfigs[status] || {
    label: status,
    color: "#6b7280",
    bgClass: "bg-gray-100 dark:bg-gray-800",
    textClass: "text-gray-800 dark:text-gray-200",
  }
}

/**
 * Hole Status-Farbe (Hex)
 */
export function getStatusColor(status: string): string {
  return getStatusConfig(status).color
}

/**
 * Hole Status-Label
 */
export function getStatusLabel(status: string): string {
  return getStatusConfig(status).label
}

/**
 * Hole Badge Props für Status
 */
export function getStatusBadgeProps(status: string): { className: string; label: string } {
  const config = getStatusConfig(status)
  return {
    className: `${config.bgClass} ${config.textClass}`,
    label: config.label,
  }
}

/**
 * Prüfe ob Status als "positiv" gilt
 */
export function isPositiveStatus(status: string): boolean {
  return ["completed", "active", "accepted", "paid", "resolved", "available"].includes(status)
}

/**
 * Prüfe ob Status als "negativ" gilt
 */
export function isNegativeStatus(status: string): boolean {
  return ["cancelled", "rejected", "overdue"].includes(status)
}

/**
 * Prüfe ob Status als "ausstehend" gilt
 */
export function isPendingStatus(status: string): boolean {
  return ["pending", "scheduled", "draft", "sent", "open"].includes(status)
}
