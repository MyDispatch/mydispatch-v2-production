"use client"

/**
 * HELP TOOLTIP KOMPONENTE
 * =======================
 * Kontextsensitive Hilfe-Tooltips für das gesamte System
 */

import { useState } from "react"
import { HelpCircle, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

interface HelpTooltipProps {
  /** Kurzer Hilfetext für Tooltip */
  content: string
  /** Optionaler ausführlicher Text für Popover */
  detailedContent?: string
  /** Optionaler Titel für das Popover */
  title?: string
  /** Position des Tooltips */
  side?: "top" | "right" | "bottom" | "left"
  /** Größe des Icons */
  size?: "sm" | "md" | "lg"
  /** Icon-Farbe */
  variant?: "default" | "muted" | "primary"
  /** Zusätzliche CSS-Klassen */
  className?: string
}

const sizeMap = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
}

const variantMap = {
  default: "text-muted-foreground hover:text-foreground",
  muted: "text-muted-foreground/60 hover:text-muted-foreground",
  primary: "text-primary/70 hover:text-primary",
}

export function HelpTooltip({
  content,
  detailedContent,
  title,
  side = "top",
  size = "md",
  variant = "default",
  className,
}: HelpTooltipProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)

  const iconClass = cn(
    "transition-colors cursor-help",
    sizeMap[size],
    variantMap[variant],
    className
  )

  // Wenn kein detaillierter Inhalt vorhanden ist, zeige nur Tooltip
  if (!detailedContent) {
    return (
      <TooltipProvider delayDuration={100}>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className={iconClass} />
          </TooltipTrigger>
          <TooltipContent side={side} className="max-w-xs">
            <p className="text-sm">{content}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  // Mit detailliertem Inhalt: Popover mit Schließen-Button
  return (
    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex">
          <HelpCircle className={iconClass} />
        </button>
      </PopoverTrigger>
      <PopoverContent side={side} className="w-80">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">{title || "Hilfe"}</h4>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setIsPopoverOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{content}</p>
          {detailedContent && (
            <p className="text-sm text-muted-foreground border-t pt-3 mt-3">
              {detailedContent}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * Inline-Hilfe für Formularfelder
 */
export function FieldHelp({
  children,
  className
}: {
  children: string
  className?: string
}) {
  return (
    <p className={cn("text-xs text-muted-foreground mt-1", className)}>
      {children}
    </p>
  )
}

/**
 * Hilfe-Badge für Feature-Erklärungen
 */
export function HelpBadge({
  label,
  content,
  className,
}: {
  label: string
  content: string
  className?: string
}) {
  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground cursor-help",
              className
            )}
          >
            {label}
            <HelpCircle className="h-3 w-3" />
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="text-sm">{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
