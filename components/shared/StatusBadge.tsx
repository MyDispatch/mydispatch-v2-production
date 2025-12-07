"use client"

/**
 * STATUS BADGE KOMPONENTE
 * =======================
 * Einheitliche Status-Anzeige für das gesamte System
 */

import { Badge } from "@/components/ui/badge"
import { getStatusConfig, getStatusBadgeProps } from "@/lib/status-utils"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: string
  size?: "sm" | "md" | "lg"
  showDot?: boolean
  className?: string
  customLabel?: string
}

const sizeClasses = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-0.5 text-sm",
  lg: "px-3 py-1 text-sm",
}

export function StatusBadge({
  status,
  size = "md",
  showDot = false,
  className,
  customLabel
}: StatusBadgeProps) {
  const { className: statusClassName, label } = getStatusBadgeProps(status)
  const config = getStatusConfig(status)

  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium border-0",
        statusClassName,
        sizeClasses[size],
        className
      )}
    >
      {showDot && (
        <span
          className="w-1.5 h-1.5 rounded-full mr-1.5"
          style={{ backgroundColor: config.color }}
        />
      )}
      {customLabel || label}
    </Badge>
  )
}

/**
 * Status-Dot ohne Text
 */
export function StatusDot({ status, className }: { status: string; className?: string }) {
  const config = getStatusConfig(status)

  return (
    <span
      className={cn(
        "inline-block w-2.5 h-2.5 rounded-full",
        className
      )}
      style={{ backgroundColor: config.color }}
      title={config.label}
    />
  )
}

/**
 * Status-Indikator mit Puls-Animation (für aktive Status)
 */
export function StatusIndicator({ status, className }: { status: string; className?: string }) {
  const config = getStatusConfig(status)
  const isActive = ["active", "in_progress"].includes(status)

  return (
    <span className={cn("relative inline-flex", className)}>
      <span
        className="w-2.5 h-2.5 rounded-full"
        style={{ backgroundColor: config.color }}
      />
      {isActive && (
        <span
          className="absolute inline-flex w-full h-full rounded-full opacity-75 animate-ping"
          style={{ backgroundColor: config.color }}
        />
      )}
    </span>
  )
}
