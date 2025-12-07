/**
 * TARIFF ACCESS CONTROL
 * =====================
 * Steuert Zugriff basierend auf Subscription-Plan
 * Master-Account (nexify.login@gmail.com) hat unbegrenzten Zugriff
 */

// Master-Account E-Mail (hat alle Rechte)
export const MASTER_ACCOUNT_EMAIL = 'nexify.login@gmail.com'

// Tarif-Limits
export const TARIFF_LIMITS = {
  starter: {
    maxVehicles: 3,
    maxDrivers: 3,
    maxCustomers: 50,
    maxBookingsPerMonth: 100,
    features: {
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      partnerManagement: false,
      customerPortal: false,
      apiAccess: false,
      liveTracking: false,
      advancedStats: false,
      phoneSupport: false,
    }
  },
  business: {
    maxVehicles: Infinity,
    maxDrivers: Infinity,
    maxCustomers: Infinity,
    maxBookingsPerMonth: Infinity,
    features: {
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      partnerManagement: true,
      customerPortal: true,
      apiAccess: true,
      liveTracking: true,
      advancedStats: true,
      phoneSupport: true,
    }
  },
  enterprise: {
    maxVehicles: Infinity,
    maxDrivers: Infinity,
    maxCustomers: Infinity,
    maxBookingsPerMonth: Infinity,
    features: {
      orderManagement: true,
      basicReporting: true,
      emailSupport: true,
      partnerManagement: true,
      customerPortal: true,
      apiAccess: true,
      liveTracking: true,
      advancedStats: true,
      phoneSupport: true,
      dedicatedManager: true,
      customIntegrations: true,
      slaGuarantee: true,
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
