/**
 * TARIFF ACCESS CONTROL
 * =====================
 * Steuert Zugriff basierend auf Subscription-Plan
 * Master-Account (nexify.login@gmail.com) hat unbegrenzten Zugriff
 *
 * TARIF-STRUKTUR (Stand: 07.12.2025):
 * - STARTER (39€/Monat): Basis-Funktionen, begrenzte Ressourcen
 * - BUSINESS (99€/Monat): Alle Features, unbegrenzte Ressourcen
 * - ENTERPRISE: Nur auf Anfrage (kein Self-Service Checkout)
 */

// Master-Account E-Mail (hat alle Rechte)
export const MASTER_ACCOUNT_EMAIL = 'nexify.login@gmail.com'

// ═══════════════════════════════════════════════════════════════════════════
// FEATURE-KATEGORIEN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Alle verfügbaren Features mit Beschreibungen
 */
export const FEATURE_DESCRIPTIONS = {
  // Basis-Features (Starter + Business)
  orderManagement: { name: 'Auftragsverwaltung', description: 'Buchungen erstellen und verwalten' },
  basicReporting: { name: 'Basis-Reporting', description: 'Standard-Statistiken und Übersichten' },
  emailSupport: { name: 'E-Mail-Support', description: 'Support per E-Mail' },
  fleetManagement: { name: 'Flottenverwaltung', description: 'Fahrzeuge und Fahrer verwalten' },
  invoicing: { name: 'Rechnungserstellung', description: 'GoBD-konforme Rechnungen' },
  documentUpload: { name: 'Dokumenten-Upload', description: 'Dokumente hochladen und verwalten' },

  // Business-Features (nur Business + Enterprise)
  partnerManagement: { name: 'Partner-Management', description: 'Aufträge an Partner weiterleiten' },
  customerPortal: { name: 'Kundenportal', description: 'Self-Service für Ihre Kunden' },
  apiAccess: { name: 'API-Zugang', description: 'Programmatischer Zugriff auf alle Daten' },
  liveTracking: { name: 'GPS Live-Tracking', description: 'Echtzeit-Standortverfolgung' },
  advancedStats: { name: 'Erweiterte Statistiken', description: 'Detaillierte Auswertungen und KPIs' },
  phoneSupport: { name: 'Telefon-Support', description: 'Prioritärer Telefon-Support' },
  videoChat: { name: 'Video-Kommunikation', description: 'Video-Chat zwischen Fahrer, Zentrale und Kunde' },
  tripHistory: { name: 'Fahrtenverlauf', description: 'GPS-Route abgeschlossener Fahrten' },
  receiptPhotos: { name: 'Beleg-Fotos', description: 'Foto-Upload für Belege und Quittungen' },

  // Enterprise-Features (nur Enterprise)
  dedicatedManager: { name: 'Account Manager', description: 'Persönlicher Ansprechpartner' },
  customIntegrations: { name: 'Custom Integrationen', description: 'Individuelle API-Integrationen' },
  slaGuarantee: { name: 'SLA-Garantie', description: '99.9% Verfügbarkeitsgarantie' },
  onPremise: { name: 'On-Premise', description: 'Installation auf eigenen Servern' },
  whiteLabel: { name: 'White-Label', description: 'Vollständig eigenes Branding' },
} as const

// ═══════════════════════════════════════════════════════════════════════════
// TARIF-DEFINITIONEN
// ═══════════════════════════════════════════════════════════════════════════

export const TARIFF_LIMITS = {
  starter: {
    maxVehicles: 3,
    maxDrivers: 3,
    maxCustomers: 50,
    maxBookingsPerMonth: 100,
    maxPartners: 0,
    price: { monthly: 3900, yearly: 37440 }, // in Cent
    features: {
      // Basis-Features ✓
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      fleetManagement: true,
      invoicing: true,
      documentUpload: true,

      // Business-Features ✗
      partnerManagement: false,
      customerPortal: false,
      apiAccess: false,
      liveTracking: false,
      advancedStats: false,
      phoneSupport: false,
      videoChat: false,
      tripHistory: false,
      receiptPhotos: false,

      // Enterprise-Features ✗
      dedicatedManager: false,
      customIntegrations: false,
      slaGuarantee: false,
      onPremise: false,
      whiteLabel: false,
    }
  },
  business: {
    maxVehicles: Infinity,
    maxDrivers: Infinity,
    maxCustomers: Infinity,
    maxBookingsPerMonth: Infinity,
    maxPartners: 10,
    price: { monthly: 9900, yearly: 95040 }, // in Cent
    features: {
      // Basis-Features ✓
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      fleetManagement: true,
      invoicing: true,
      documentUpload: true,

      // Business-Features ✓
      partnerManagement: true,
      customerPortal: true,
      apiAccess: true,
      liveTracking: true,
      advancedStats: true,
      phoneSupport: true,
      videoChat: true,
      tripHistory: true,
      receiptPhotos: true,

      // Enterprise-Features ✗
      dedicatedManager: false,
      customIntegrations: false,
      slaGuarantee: false,
      onPremise: false,
      whiteLabel: false,
    }
  },
  enterprise: {
    maxVehicles: Infinity,
    maxDrivers: Infinity,
    maxCustomers: Infinity,
    maxBookingsPerMonth: Infinity,
    maxPartners: Infinity,
    price: { monthly: null, yearly: null }, // Auf Anfrage
    features: {
      // Alle Features ✓
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      fleetManagement: true,
      invoicing: true,
      documentUpload: true,
      partnerManagement: true,
      customerPortal: true,
      apiAccess: true,
      liveTracking: true,
      advancedStats: true,
      phoneSupport: true,
      videoChat: true,
      tripHistory: true,
      receiptPhotos: true,
      dedicatedManager: true,
      customIntegrations: true,
      slaGuarantee: true,
      onPremise: true,
      whiteLabel: true,
    }
  }
} as const

export type TariffPlan = keyof typeof TARIFF_LIMITS
export type FeatureKey = keyof typeof TARIFF_LIMITS.business.features

/**
 * Prueft ob ein User der Master-Account ist
 */
export function isMasterAccount(email: string | undefined | null): boolean {
  return email?.toLowerCase() === MASTER_ACCOUNT_EMAIL.toLowerCase()
}

/**
 * Gibt Tarif-Limits fuer einen Plan zurueck
 */
export function getTariffLimits(plan: string) {
  const normalizedPlan = (plan || 'starter').toLowerCase() as TariffPlan
  return TARIFF_LIMITS[normalizedPlan] || TARIFF_LIMITS.starter
}

/**
 * Prueft ob ein Feature im Tarif enthalten ist
 */
export function hasFeature(plan: string, feature: FeatureKey, email?: string): boolean {
  // Master-Account hat alle Features
  if (isMasterAccount(email)) return true

  const limits = getTariffLimits(plan)
  return limits.features[feature] ?? false
}

/**
 * Prueft ob Limit erreicht ist
 */
export function isLimitReached(
  plan: string,
  limitType: 'vehicles' | 'drivers' | 'customers' | 'bookings',
  currentCount: number,
  email?: string
): boolean {
  // Master-Account hat keine Limits
  if (isMasterAccount(email)) return false

  const limits = getTariffLimits(plan)

  switch (limitType) {
    case 'vehicles':
      return currentCount >= limits.maxVehicles
    case 'drivers':
      return currentCount >= limits.maxDrivers
    case 'customers':
      return currentCount >= limits.maxCustomers
    case 'bookings':
      return currentCount >= limits.maxBookingsPerMonth
    default:
      return false
  }
}

/**
 * Gibt verbleibende Anzahl zurueck
 */
export function getRemainingCount(
  plan: string,
  limitType: 'vehicles' | 'drivers' | 'customers' | 'bookings',
  currentCount: number,
  email?: string
): number {
  if (isMasterAccount(email)) return Infinity

  const limits = getTariffLimits(plan)

  let max: number
  switch (limitType) {
    case 'vehicles':
      max = limits.maxVehicles
      break
    case 'drivers':
      max = limits.maxDrivers
      break
    case 'customers':
      max = limits.maxCustomers
      break
    case 'bookings':
      max = limits.maxBookingsPerMonth
      break
    default:
      max = 0
  }

  return Math.max(0, max - currentCount)
}

/**
 * Subscription-Status Typen
 */
export type SubscriptionStatus = 'active' | 'trial' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete'

/**
 * Prueft ob Subscription aktiv ist
 */
export function isSubscriptionActive(status: string | null | undefined): boolean {
  const activeStatuses: SubscriptionStatus[] = ['active', 'trial']
  return activeStatuses.includes(status as SubscriptionStatus)
}

/**
 * Prueft ob Account Zugriff hat (bezahlt oder Master)
 */
export function hasAccountAccess(
  subscriptionStatus: string | null | undefined,
  email?: string
): boolean {
  // Master-Account hat immer Zugriff
  if (isMasterAccount(email)) return true

  return isSubscriptionActive(subscriptionStatus)
}
