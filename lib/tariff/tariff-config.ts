/**
 * MYDISPATCH TARIF-KONFIGURATION
 * ==============================
 * Zentrale Definition aller Tarife und Features
 *
 * WICHTIG: Diese Datei ist die Single Source of Truth für alle Tarif-bezogenen
 * Entscheidungen in der Anwendung.
 *
 * TARIF-STRUKTUR:
 * - Starter (39€/Monat): 3 Fahrzeuge, 3 Fahrer, Basis-Funktionen
 *   → Add-On: +2,90€/Monat pro zusätzlichem Fahrer oder Fahrzeug
 * - Business (99€/Monat): Unbegrenzt, alle Features inkl. Video-Chat, GPS, Kundenportal
 * - Enterprise: Nur auf Anfrage (kein direkter Checkout)
 */

// ═══════════════════════════════════════════════════════════════════════════
// TYPEN
// ═══════════════════════════════════════════════════════════════════════════

export type SubscriptionTier = "starter" | "business" | "enterprise"
export type BillingPeriod = "monthly" | "yearly"

export interface TariffFeature {
  id: string
  name: string
  description: string
  includedIn: SubscriptionTier[]
  /** Feature nur für Business+ verfügbar */
  businessOnly?: boolean
}

export interface TariffLimit {
  vehicles: number
  drivers: number
  bookingsPerMonth: number
  customers: number
  partners: number
  apiRequests: number
}

export interface TariffPrice {
  monthly: number      // In Cent
  yearly: number       // In Cent (Gesamtjahr)
  monthlyDisplay: string
  yearlyDisplay: string
  savings: string
}

// ═══════════════════════════════════════════════════════════════════════════
// ADD-ON KONFIGURATION (nur für Starter)
// ═══════════════════════════════════════════════════════════════════════════

export interface AddOn {
  id: string
  name: string
  description: string
  pricePerUnit: number      // In Cent pro Monat
  pricePerUnitYearly: number // In Cent pro Jahr (mit Rabatt)
  priceDisplay: string
  unit: string
  applicableTo: SubscriptionTier[]
  stripePriceId: string | null
}

export const ADD_ONS: Record<string, AddOn> = {
  extra_driver: {
    id: "extra_driver",
    name: "Zusätzlicher Fahrer",
    description: "Erweiterung über die 3 inkludierten Fahrer hinaus",
    pricePerUnit: 290,        // 2,90€
    pricePerUnitYearly: 2784, // 2,32€/Monat bei Jahreszahlung (20% Rabatt)
    priceDisplay: "2,90€",
    unit: "Fahrer",
    applicableTo: ["starter"],
    stripePriceId: process.env.STRIPE_PRICE_ADDON_DRIVER || "price_addon_driver"
  },
  extra_vehicle: {
    id: "extra_vehicle",
    name: "Zusätzliches Fahrzeug",
    description: "Erweiterung über die 3 inkludierten Fahrzeuge hinaus",
    pricePerUnit: 290,        // 2,90€
    pricePerUnitYearly: 2784, // 2,32€/Monat bei Jahreszahlung (20% Rabatt)
    priceDisplay: "2,90€",
    unit: "Fahrzeug",
    applicableTo: ["starter"],
    stripePriceId: process.env.STRIPE_PRICE_ADDON_VEHICLE || "price_addon_vehicle"
  }
}

export interface Tariff {
  id: SubscriptionTier
  name: string
  description: string
  popular: boolean
  /** Nur Anfrage, kein direkter Checkout */
  inquiryOnly?: boolean
  price: TariffPrice
  limits: TariffLimit
  /** Inkludierte Basis-Einheiten (für Add-On-Berechnung) */
  includedUnits: {
    vehicles: number
    drivers: number
  }
  features: string[]
  /** Hervorgehobene Features für Marketing */
  highlights?: string[]
  stripePrices: {
    monthly: string | null
    yearly: string | null
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// TARIF-DEFINITIONEN (nur 2 Tarife + Enterprise auf Anfrage)
// ═══════════════════════════════════════════════════════════════════════════

export const TARIFFS: Record<SubscriptionTier, Tariff> = {
  starter: {
    id: "starter",
    name: "Starter",
    description: "Perfekt für kleine Flotten & Einsteiger",
    popular: false,
    price: {
      monthly: 3900,        // 39€
      yearly: 37440,        // 312€ (39€ * 12 * 0.8)
      monthlyDisplay: "39€",
      yearlyDisplay: "31,20€",
      savings: "-20%"
    },
    limits: {
      vehicles: 3,          // Inkludiert, erweiterbar mit Add-On
      drivers: 3,           // Inkludiert, erweiterbar mit Add-On
      bookingsPerMonth: 100,
      customers: 50,
      partners: 0,
      apiRequests: 1000
    },
    includedUnits: {
      vehicles: 3,
      drivers: 3
    },
    features: [
      "Bis zu 3 Fahrzeuge inkludiert",
      "Bis zu 3 Fahrer inkludiert",
      "Auftragsverwaltung",
      "Basis-Dashboard & Statistiken",
      "Email-Support",
      "DSGVO-konforme Datenspeicherung",
      "Server in Deutschland"
    ],
    highlights: [
      "Einfacher Einstieg",
      "+2,90€/Monat pro zusätzlichem Fahrer oder Fahrzeug",
      "Sofort startklar"
    ],
    stripePrices: {
      monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "price_starter_monthly",
      yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || "price_starter_yearly"
    }
  },

  business: {
    id: "business",
    name: "Business",
    description: "Alles inklusive für wachsende Unternehmen",
    popular: true,
    price: {
      monthly: 9900,        // 99€
      yearly: 95040,        // 792€ (99€ * 12 * 0.8)
      monthlyDisplay: "99€",
      yearlyDisplay: "79,20€",
      savings: "-20%"
    },
    limits: {
      vehicles: -1,         // Unbegrenzt
      drivers: -1,          // Unbegrenzt
      bookingsPerMonth: -1, // Unbegrenzt
      customers: -1,        // Unbegrenzt
      partners: 10,
      apiRequests: 10000
    },
    includedUnits: {
      vehicles: -1,         // Unbegrenzt
      drivers: -1           // Unbegrenzt
    },
    features: [
      "Unbegrenzte Fahrzeuge",
      "Unbegrenzte Fahrer",
      "Alle Starter-Features",
      "Erweiterte Statistiken & Reports",
      "Partner-Management",
      "Kundenportal (White-Label)",
      "Video-Chat & Kommunikation",
      "GPS Live-Tracking",
      "API-Zugang",
      "Telefon-Support & Priority"
    ],
    highlights: [
      "Alles unbegrenzt",
      "Video-Chat mit Kunden & Fahrern",
      "GPS Live-Tracking",
      "Kundenportal inklusive"
    ],
    stripePrices: {
      monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || "price_business_monthly",
      yearly: process.env.STRIPE_PRICE_BUSINESS_YEARLY || "price_business_yearly"
    }
  },

  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    description: "Maßgeschneidert für große Flotten",
    popular: false,
    inquiryOnly: true,      // Kein direkter Checkout!
    price: {
      monthly: 0,           // Individuell
      yearly: 0,
      monthlyDisplay: "Auf Anfrage",
      yearlyDisplay: "Auf Anfrage",
      savings: ""
    },
    limits: {
      vehicles: -1,
      drivers: -1,
      bookingsPerMonth: -1,
      customers: -1,
      partners: -1,
      apiRequests: -1
    },
    includedUnits: {
      vehicles: -1,
      drivers: -1
    },
    features: [
      "Alle Business-Features",
      "Dedizierter Account Manager",
      "Custom Integrationen",
      "SLA-Garantie",
      "On-Premise Option",
      "Individuelle Schulungen"
    ],
    highlights: [
      "Persönliche Beratung",
      "Individuelle Anpassungen",
      "Premium Support 24/7"
    ],
    stripePrices: {
      monthly: null,
      yearly: null
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// FEATURE-DEFINITIONEN
// ═══════════════════════════════════════════════════════════════════════════

export const FEATURES: TariffFeature[] = [
  {
    id: "fleet_management",
    name: "Flottenverwaltung",
    description: "Fahrzeuge und Fahrer verwalten",
    includedIn: ["starter", "business", "enterprise"]
  },
  {
    id: "booking_system",
    name: "Buchungssystem",
    description: "Aufträge erstellen und verwalten",
    includedIn: ["starter", "business", "enterprise"]
  },
  {
    id: "basic_dashboard",
    name: "Dashboard & Statistiken",
    description: "Übersicht aller wichtigen Kennzahlen",
    includedIn: ["starter", "business", "enterprise"]
  },
  {
    id: "customer_portal",
    name: "Kundenportal",
    description: "Self-Service für Ihre Kunden",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "partner_management",
    name: "Partner-Management",
    description: "Aufträge an Partner weiterleiten",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "video_chat",
    name: "Video-Chat",
    description: "Video-Kommunikation mit Kunden & Fahrern",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "gps_live_tracking",
    name: "GPS Live-Tracking",
    description: "Echtzeit-Standortverfolgung aller Fahrzeuge",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "unified_communication",
    name: "Einheitliche Kommunikation",
    description: "Chat, Email, Anrufe in einer Oberfläche",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "api_access",
    name: "API-Zugang",
    description: "Programmzugriff auf alle Daten",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "advanced_analytics",
    name: "Erweiterte Statistiken",
    description: "Detaillierte Auswertungen & Reports",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "white_label",
    name: "White-Label",
    description: "Eigenes Branding im Kundenportal",
    includedIn: ["business", "enterprise"],
    businessOnly: true
  },
  {
    id: "dedicated_support",
    name: "Dedizierter Account Manager",
    description: "Persönlicher Ansprechpartner",
    includedIn: ["enterprise"]
  },
  {
    id: "custom_integrations",
    name: "Custom Integrationen",
    description: "Anbindung an Ihre bestehenden Systeme",
    includedIn: ["enterprise"]
  },
  {
    id: "sla",
    name: "SLA-Garantie",
    description: "Garantierte Verfügbarkeit 99.9%",
    includedIn: ["enterprise"]
  }
]

// ═══════════════════════════════════════════════════════════════════════════
// HILFSFUNKTIONEN
// ═══════════════════════════════════════════════════════════════════════════

/** Fallback-Tarif wenn kein Plan existiert */
const DEFAULT_TIER: SubscriptionTier = "starter"

/**
 * Holt Tarif-Details
 */
export function getTariff(tier: SubscriptionTier): Tariff {
  return TARIFFS[tier] || TARIFFS[DEFAULT_TIER]
}

/**
 * Prüft ob ein Feature für einen Tarif verfügbar ist
 */
export function hasFeature(tier: SubscriptionTier, featureId: string): boolean {
  const feature = FEATURES.find(f => f.id === featureId)
  return feature?.includedIn.includes(tier) ?? false
}

/**
 * Holt die Limits für einen Tarif
 */
export function getLimits(tier: SubscriptionTier): TariffLimit {
  return TARIFFS[tier]?.limits || TARIFFS[DEFAULT_TIER].limits
}

/**
 * Prüft ob ein Limit erreicht ist (-1 = unbegrenzt)
 * Berücksichtigt auch Add-On-Erweiterungen
 */
export function isLimitReached(
  tier: SubscriptionTier,
  limitType: keyof TariffLimit,
  currentValue: number,
  addOnCount: number = 0
): boolean {
  const baseLimit = getLimits(tier)[limitType]
  if (baseLimit === -1) return false

  // Add-On erweitert das Limit
  const effectiveLimit = baseLimit + addOnCount
  return currentValue >= effectiveLimit
}

/**
 * Berechnet den Preis für eine Periode
 */
export function getPrice(tier: SubscriptionTier, period: BillingPeriod): number {
  const tariff = TARIFFS[tier]
  return period === "monthly" ? tariff.price.monthly : tariff.price.yearly
}

/**
 * Formatiert den Preis zur Anzeige
 */
export function formatPrice(cents: number): string {
  if (cents === 0) return "0€"
  const euros = cents / 100
  return euros % 1 === 0
    ? `${euros}€`
    : `${euros.toFixed(2).replace(".", ",")}€`
}

/**
 * Holt die Stripe Price ID
 */
export function getStripePriceId(
  tier: SubscriptionTier,
  period: BillingPeriod
): string | null {
  return TARIFFS[tier]?.stripePrices[period] || null
}

/**
 * Bestimmt den Tarif aus einer Stripe Price ID
 */
export function getTierFromPriceId(priceId: string): SubscriptionTier {
  for (const [tier, tariff] of Object.entries(TARIFFS)) {
    if (tariff.stripePrices.monthly === priceId ||
        tariff.stripePrices.yearly === priceId) {
      return tier as SubscriptionTier
    }
  }
  return DEFAULT_TIER
}

/**
 * Prüft ob ein Upgrade möglich ist
 */
export function canUpgrade(
  currentTier: SubscriptionTier,
  targetTier: SubscriptionTier
): boolean {
  const tierOrder: SubscriptionTier[] = ["starter", "business", "enterprise"]
  return tierOrder.indexOf(targetTier) > tierOrder.indexOf(currentTier)
}

/**
 * Holt alle verfügbaren Upgrade-Optionen
 */
export function getUpgradeOptions(currentTier: SubscriptionTier): Tariff[] {
  const tierOrder: SubscriptionTier[] = ["starter", "business", "enterprise"]
  const currentIndex = tierOrder.indexOf(currentTier)

  return tierOrder
    .slice(currentIndex + 1)
    .map(tier => TARIFFS[tier])
}

// ═══════════════════════════════════════════════════════════════════════════
// ADD-ON FUNKTIONEN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Prüft ob Add-Ons für einen Tarif verfügbar sind
 */
export function supportsAddOns(tier: SubscriptionTier): boolean {
  return tier === "starter"
}

/**
 * Berechnet Add-On-Kosten pro Monat (in Cent)
 */
export function calculateAddOnCost(
  extraDrivers: number,
  extraVehicles: number,
  period: BillingPeriod = "monthly"
): number {
  const driverAddOn = ADD_ONS.extra_driver
  const vehicleAddOn = ADD_ONS.extra_vehicle

  const driverCost = extraDrivers * (period === "monthly"
    ? driverAddOn.pricePerUnit
    : driverAddOn.pricePerUnitYearly / 12)

  const vehicleCost = extraVehicles * (period === "monthly"
    ? vehicleAddOn.pricePerUnit
    : vehicleAddOn.pricePerUnitYearly / 12)

  return Math.round(driverCost + vehicleCost)
}

/**
 * Berechnet Gesamtkosten inkl. Add-Ons
 */
export function calculateTotalCost(
  tier: SubscriptionTier,
  period: BillingPeriod,
  extraDrivers: number = 0,
  extraVehicles: number = 0
): { base: number; addOns: number; total: number } {
  const base = getPrice(tier, period)

  // Add-Ons nur für Starter verfügbar
  const addOns = supportsAddOns(tier)
    ? calculateAddOnCost(extraDrivers, extraVehicles, period) * (period === "yearly" ? 12 : 1)
    : 0

  return {
    base,
    addOns,
    total: base + addOns
  }
}

/**
 * Berechnet wie viele zusätzliche Einheiten über dem Basis-Limit liegen
 */
export function getExtraUnitsNeeded(
  tier: SubscriptionTier,
  currentVehicles: number,
  currentDrivers: number
): { extraVehicles: number; extraDrivers: number } {
  const tariff = getTariff(tier)
  const included = tariff.includedUnits

  if (included.vehicles === -1 || included.drivers === -1) {
    return { extraVehicles: 0, extraDrivers: 0 }
  }

  return {
    extraVehicles: Math.max(0, currentVehicles - included.vehicles),
    extraDrivers: Math.max(0, currentDrivers - included.drivers)
  }
}

/**
 * Holt verfügbare Tarife für die Preisseite (ohne Enterprise wenn inquiryOnly)
 */
export function getCheckoutTariffs(): Tariff[] {
  return Object.values(TARIFFS).filter(t => !t.inquiryOnly)
}

/**
 * Prüft ob Tarif nur auf Anfrage verfügbar ist
 */
export function isInquiryOnly(tier: SubscriptionTier): boolean {
  return TARIFFS[tier]?.inquiryOnly === true
}
