/**
 * MYDISPATCH TARIF-KONFIGURATION
 * ==============================
 * Zentrale Definition aller Tarife und Features
 *
 * WICHTIG: Diese Datei ist die Single Source of Truth für alle Tarif-bezogenen
 * Entscheidungen in der Anwendung.
 */

// ═══════════════════════════════════════════════════════════════════════════
// TYPEN
// ═══════════════════════════════════════════════════════════════════════════

export type SubscriptionTier = "free" | "starter" | "business" | "enterprise"
export type BillingPeriod = "monthly" | "yearly"

export interface TariffFeature {
  id: string
  name: string
  description: string
  includedIn: SubscriptionTier[]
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

export interface Tariff {
  id: SubscriptionTier
  name: string
  description: string
  popular: boolean
  price: TariffPrice
  limits: TariffLimit
  features: string[]
  stripePrices: {
    monthly: string | null
    yearly: string | null
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// TARIF-DEFINITIONEN
// ═══════════════════════════════════════════════════════════════════════════

export const TARIFFS: Record<SubscriptionTier, Tariff> = {
  free: {
    id: "free",
    name: "Free",
    description: "Zum Testen",
    popular: false,
    price: {
      monthly: 0,
      yearly: 0,
      monthlyDisplay: "0€",
      yearlyDisplay: "0€",
      savings: ""
    },
    limits: {
      vehicles: 1,
      drivers: 1,
      bookingsPerMonth: 10,
      customers: 5,
      partners: 0,
      apiRequests: 100
    },
    features: [
      "1 Fahrzeug",
      "1 Fahrer",
      "10 Buchungen/Monat",
      "Basis-Dashboard"
    ],
    stripePrices: {
      monthly: null,
      yearly: null
    }
  },

  starter: {
    id: "starter",
    name: "Starter",
    description: "Perfekt für kleine Flotten",
    popular: false,
    price: {
      monthly: 3900,        // 39€
      yearly: 37440,        // 312€ (39€ * 12 * 0.8)
      monthlyDisplay: "39€",
      yearlyDisplay: "31,20€",
      savings: "-20%"
    },
    limits: {
      vehicles: 3,
      drivers: 3,
      bookingsPerMonth: 100,
      customers: 50,
      partners: 0,
      apiRequests: 1000
    },
    features: [
      "Bis zu 3 Fahrzeuge",
      "Bis zu 3 Fahrer",
      "Auftragsverwaltung",
      "Basis-Reporting",
      "Email-Support"
    ],
    stripePrices: {
      monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "price_starter_monthly",
      yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || "price_starter_yearly"
    }
  },

  business: {
    id: "business",
    name: "Business",
    description: "Für wachsende Unternehmen",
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
    features: [
      "Unbegrenzte Fahrzeuge",
      "Unbegrenzte Fahrer",
      "Alle Starter-Features",
      "Erweiterte Statistiken",
      "Partner-Management",
      "Kundenportal",
      "API-Zugang",
      "Telefon-Support"
    ],
    stripePrices: {
      monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || "price_business_monthly",
      yearly: process.env.STRIPE_PRICE_BUSINESS_YEARLY || "price_business_yearly"
    }
  },

  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    description: "Für große Flotten",
    popular: false,
    price: {
      monthly: 0,           // Individuell
      yearly: 0,
      monthlyDisplay: "Individuell",
      yearlyDisplay: "Individuell",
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
    features: [
      "Unbegrenzte Fahrzeuge",
      "Unbegrenzte Fahrer",
      "Alle Business-Features",
      "Dedizierter Account Manager",
      "Custom Integrationen",
      "SLA-Garantie",
      "On-Premise Option"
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
    includedIn: ["free", "starter", "business", "enterprise"]
  },
  {
    id: "booking_system",
    name: "Buchungssystem",
    description: "Aufträge erstellen und verwalten",
    includedIn: ["free", "starter", "business", "enterprise"]
  },
  {
    id: "customer_portal",
    name: "Kundenportal",
    description: "Self-Service für Ihre Kunden",
    includedIn: ["business", "enterprise"]
  },
  {
    id: "partner_management",
    name: "Partner-Management",
    description: "Aufträge an Partner weiterleiten",
    includedIn: ["business", "enterprise"]
  },
  {
    id: "api_access",
    name: "API-Zugang",
    description: "Programmzugriff auf alle Daten",
    includedIn: ["business", "enterprise"]
  },
  {
    id: "advanced_analytics",
    name: "Erweiterte Statistiken",
    description: "Detaillierte Auswertungen",
    includedIn: ["business", "enterprise"]
  },
  {
    id: "white_label",
    name: "White-Label",
    description: "Eigenes Branding",
    includedIn: ["enterprise"]
  },
  {
    id: "sla",
    name: "SLA-Garantie",
    description: "Garantierte Verfügbarkeit",
    includedIn: ["enterprise"]
  }
]

// ═══════════════════════════════════════════════════════════════════════════
// HILFSFUNKTIONEN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Holt Tarif-Details
 */
export function getTariff(tier: SubscriptionTier): Tariff {
  return TARIFFS[tier] || TARIFFS.free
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
  return TARIFFS[tier]?.limits || TARIFFS.free.limits
}

/**
 * Prüft ob ein Limit erreicht ist (-1 = unbegrenzt)
 */
export function isLimitReached(
  tier: SubscriptionTier,
  limitType: keyof TariffLimit,
  currentValue: number
): boolean {
  const limit = getLimits(tier)[limitType]
  if (limit === -1) return false
  return currentValue >= limit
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
  return `${(cents / 100).toFixed(2).replace(".", ",")}€`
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
  return "free"
}

/**
 * Prüft ob ein Upgrade möglich ist
 */
export function canUpgrade(
  currentTier: SubscriptionTier,
  targetTier: SubscriptionTier
): boolean {
  const tierOrder: SubscriptionTier[] = ["free", "starter", "business", "enterprise"]
  return tierOrder.indexOf(targetTier) > tierOrder.indexOf(currentTier)
}

/**
 * Holt alle verfügbaren Upgrade-Optionen
 */
export function getUpgradeOptions(currentTier: SubscriptionTier): Tariff[] {
  const tierOrder: SubscriptionTier[] = ["free", "starter", "business", "enterprise"]
  const currentIndex = tierOrder.indexOf(currentTier)

  return tierOrder
    .slice(currentIndex + 1)
    .map(tier => TARIFFS[tier])
    .filter(tariff => tariff.price.monthly > 0 || tariff.id === "enterprise")
}
