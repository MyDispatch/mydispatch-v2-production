"use client"

/**
 * MYDISPATCH GLOBAL CHATBOT WRAPPER
 *
 * Wird im Root-Layout eingebunden und erkennt automatisch
 * den Kontext basierend auf der aktuellen Route
 */

import { usePathname } from "next/navigation"
import { IntelligentChatbot } from "@/components/ai/IntelligentChatbot"

type ChatContext = "lead" | "dashboard" | "driver" | "customer" | "admin" | "billing" | "support"

export function GlobalChatbot() {
  const pathname = usePathname()

  // Kontext basierend auf Route ermitteln
  const getContext = (): ChatContext => {
    if (!pathname) return "lead"

    // Dashboard Bereiche
    if (pathname.startsWith("/dashboard")) return "dashboard"
    if (pathname.startsWith("/auftraege")) return "dashboard"
    if (pathname.startsWith("/kunden")) return "dashboard"
    if (pathname.startsWith("/fahrer") && !pathname.includes("portal")) return "dashboard"
    if (pathname.startsWith("/fleet")) return "dashboard"
    if (pathname.startsWith("/statistiken")) return "dashboard"

    // Fahrer-Portal
    if (pathname.startsWith("/fahrer-portal")) return "driver"

    // Kunden-Portal
    if (pathname.startsWith("/kunden-portal")) return "customer"
    if (pathname.startsWith("/c/")) return "customer"

    // Admin
    if (pathname.startsWith("/admin")) return "admin"

    // Billing/Finanzen
    if (pathname.startsWith("/finanzen")) return "billing"
    if (pathname.startsWith("/rechnungen")) return "billing"
    if (pathname.startsWith("/pricing")) return "billing"
    if (pathname.startsWith("/preise")) return "billing"

    // Support
    if (pathname.startsWith("/contact")) return "support"
    if (pathname.startsWith("/faq")) return "support"
    if (pathname.startsWith("/nexify-support")) return "support"

    // Default: Marketing/Lead
    return "lead"
  }

  // Auf bestimmten Seiten nicht anzeigen
  const hiddenPaths = [
    "/auth/login",
    "/auth/sign-up",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/impressum",
    "/datenschutz",
    "/agb",
    "/nutzungsbedingungen",
    "/terms"
  ]

  if (pathname && hiddenPaths.some(path => pathname.startsWith(path))) {
    return null
  }

  return (
    <IntelligentChatbot
      context={getContext()}
      variant="floating"
      position="bottom-right"
    />
  )
}
