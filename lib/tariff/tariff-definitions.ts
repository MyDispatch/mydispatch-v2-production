/**
 * MYDISPATCH TARIF-DEFINITIONEN (Marketing/UI)
 * =============================================
 * Diese Datei enthält die UI-optimierten Tarifdaten für Marketing-Seiten.
 * Die technische Konfiguration befindet sich in tariff-config.ts
 *
 * STRUKTUR:
 * - Starter (39€): Basis-Tarif mit 3 Fahrern/Fahrzeugen + Add-On-Option
 * - Business (99€): Alles inklusive - Video-Chat, GPS, Kundenportal
 * - Enterprise: Nur auf Anfrage
 */

export interface TariffDefinition {
  id: "starter" | "business" | "enterprise"
  name: string
  description: string
  priceMonthlyFormatted: string
  priceYearlyFormatted: string
  badge?: string
  ctaText: string
  highlighted: boolean
  inquiryOnly?: boolean
  addOnInfo?: string
  highlights: string[]
  features: Array<{ name: string; included: boolean }>
}

export const ALL_TARIFFS: TariffDefinition[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfekt für kleine Flotten & Einsteiger",
    priceMonthlyFormatted: "39€",
    priceYearlyFormatted: "31,20€",
    ctaText: "Jetzt starten",
    highlighted: false,
    addOnInfo: "+2,90€ pro zusätzlichem Fahrer oder Fahrzeug",
    highlights: [
      "Einfacher Einstieg",
      "3 Fahrer/Fahrzeuge inkludiert",
      "Flexibel erweiterbar"
    ],
    features: [
      { name: "Bis zu 3 Fahrzeuge inkludiert", included: true },
      { name: "Bis zu 3 Fahrer inkludiert", included: true },
      { name: "Auftragsverwaltung", included: true },
      { name: "Basis-Dashboard & Statistiken", included: true },
      { name: "Rechnungserstellung (GoBD-konform)", included: true },
      { name: "Email-Support", included: true },
      { name: "DSGVO-konforme Datenspeicherung", included: true },
      { name: "Server in Deutschland", included: true },
      { name: "Video-Chat", included: false },
      { name: "GPS Live-Tracking", included: false },
      { name: "Kundenportal", included: false },
      { name: "API-Zugang", included: false },
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "Alles inklusive für wachsende Unternehmen",
    priceMonthlyFormatted: "99€",
    priceYearlyFormatted: "79,20€",
    badge: "Empfohlen",
    ctaText: "Jetzt starten",
    highlighted: true,
    highlights: [
      "Alles unbegrenzt",
      "Video-Chat mit Kunden & Fahrern",
      "GPS Live-Tracking in Echtzeit",
      "Kundenportal inklusive"
    ],
    features: [
      { name: "Unbegrenzte Fahrzeuge", included: true },
      { name: "Unbegrenzte Fahrer", included: true },
      { name: "Alle Starter-Features", included: true },
      { name: "Video-Chat mit Kunden & Fahrern", included: true },
      { name: "GPS Live-Tracking", included: true },
      { name: "Einheitliche Kommunikation", included: true },
      { name: "Kundenportal (White-Label)", included: true },
      { name: "Partner-Management", included: true },
      { name: "Erweiterte Statistiken & Reports", included: true },
      { name: "API-Zugang", included: true },
      { name: "Fahrtenverlauf mit GPS-Route", included: true },
      { name: "Telefon-Support & Priority", included: true },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Maßgeschneidert für große Flotten",
    priceMonthlyFormatted: "Auf Anfrage",
    priceYearlyFormatted: "Auf Anfrage",
    ctaText: "Beratung anfordern",
    highlighted: false,
    inquiryOnly: true,
    highlights: [
      "Persönliche Beratung",
      "Individuelle Anpassungen",
      "Premium Support 24/7"
    ],
    features: [
      { name: "Alle Business-Features", included: true },
      { name: "Dedizierter Account Manager", included: true },
      { name: "Custom Integrationen", included: true },
      { name: "SLA-Garantie (99.9%)", included: true },
      { name: "On-Premise Option", included: true },
      { name: "Individuelle Schulungen", included: true },
    ],
  },
]

/**
 * Holt nur die kaufbaren Tarife (nicht Enterprise)
 */
export function getCheckoutTariffs(): TariffDefinition[] {
  return ALL_TARIFFS.filter(t => !t.inquiryOnly)
}

/**
 * Holt einen Tarif nach ID
 */
export function getTariffById(id: string): TariffDefinition | undefined {
  return ALL_TARIFFS.find(t => t.id === id)
}
