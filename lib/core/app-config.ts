/**
 * MYDISPATCH APP CONFIGURATION
 * ============================
 * Zentrale Konfiguration für die gesamte Anwendung
 * Single Source of Truth für alle App-weiten Einstellungen
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

// =============================================================================
// ENVIRONMENT
// =============================================================================

export const ENV = {
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  nodeEnv: process.env.NODE_ENV || 'development',
} as const

// =============================================================================
// APP METADATA
// =============================================================================

export const APP = {
  name: 'MyDispatch',
  version: '2.0.1',
  description: 'Professionelle Dispositions-Software für Taxi- und Mietwagenunternehmen',
  author: 'Nexify UG (haftungsbeschränkt)',

  // URLs
  url: {
    production: 'https://my-dispatch.de',
    staging: 'https://staging.my-dispatch.de',
    current: process.env.NEXT_PUBLIC_APP_URL || 'https://my-dispatch.de',
  },

  // Contact
  support: {
    email: 'support@my-dispatch.de',
    phone: '+49 176 72477746',
    hours: 'Mo-Fr 09:00-18:00',
  },

  // Social
  social: {
    twitter: '@mydispatch_de',
    linkedin: 'company/mydispatch',
  },
} as const

// =============================================================================
// COMPANY DATA (Nexify UG)
// =============================================================================

export const COMPANY = {
  name: 'Nexify UG (haftungsbeschränkt)',
  owner: 'Philippe Cournault',

  address: {
    street: 'Im Winkel 7',
    zip: '63619',
    city: 'Bad Orb',
    country: 'Deutschland',
    countryCode: 'DE',
    full: 'Im Winkel 7, 63619 Bad Orb, Deutschland',
    formatted: 'Im Winkel 7\n63619 Bad Orb\nDeutschland',
  },

  contact: {
    phone: '+49 176 72477746',
    email: 'info@nexify.de',
    support: 'support@my-dispatch.de',
    website: 'https://nexify.de',
  },

  legal: {
    registrationCourt: 'Amtsgericht Hanau',
    registrationNumber: 'HRB XXXXX', // TODO: Eintragen
    vatId: 'DE XXXXXXXXX', // TODO: Eintragen
    taxId: 'XX/XXX/XXXXX', // TODO: Eintragen
  },

  bank: {
    name: 'Sparkasse Bad Orb',
    iban: 'DE XX XXXX XXXX XXXX XXXX XX',
    bic: 'XXXXXXXX',
  },
} as const

// =============================================================================
// SUPABASE CONFIGURATION
// =============================================================================

export const SUPABASE = {
  projectId: 'ykfufejycdgwonrlbhzn',
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ykfufejycdgwonrlbhzn.supabase.co',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',

  // Tabellen-Namen (für Konsistenz)
  tables: {
    profiles: 'profiles',
    companies: 'companies',
    drivers: 'drivers',
    vehicles: 'vehicles',
    bookings: 'bookings',
    invoices: 'invoices',
    conversations: 'conversations',
    messages: 'messages',
    notifications: 'notifications',
  },

  // Storage Buckets
  storage: {
    companyAssets: 'company-assets',
    driverDocuments: 'driver-documents',
    invoices: 'invoices',
    avatars: 'avatars',
  },
} as const

// =============================================================================
// TARIFFS & PRICING
// =============================================================================

export const TARIFFS = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 39,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Bis zu 3 Fahrer',
      'Bis zu 3 Fahrzeuge',
      '100 Buchungen/Monat',
      'E-Mail Support',
      'Basis-Statistiken',
    ],
    limits: {
      drivers: 3,
      vehicles: 3,
      bookingsPerMonth: 100,
    },
  },
  business: {
    id: 'business',
    name: 'Business',
    price: 99,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Unbegrenzte Fahrer',
      'Unbegrenzte Fahrzeuge',
      'Unbegrenzte Buchungen',
      'Prioritäts-Support',
      'Erweiterte Statistiken',
      'API-Zugang',
      'Eigene Landingpage',
      'Buchungs-Widget',
    ],
    limits: {
      drivers: -1, // Unbegrenzt
      vehicles: -1,
      bookingsPerMonth: -1,
    },
    recommended: true,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: null, // Auf Anfrage
    currency: 'EUR',
    interval: 'month',
    features: [
      'Alle Business-Features',
      'Dedizierter Account Manager',
      'SLA-Garantie',
      'On-Premise Option',
      'Custom Integrationen',
      'White-Label Lösung',
    ],
    limits: {
      drivers: -1,
      vehicles: -1,
      bookingsPerMonth: -1,
    },
  },
} as const

// =============================================================================
// DESIGN SYSTEM
// =============================================================================

export const DESIGN = {
  // Markenfarben
  colors: {
    ciBlau: {
      DEFAULT: '#343f60',
      light: '#4a5578',
      dark: '#252d45',
      rgb: '52, 63, 96',
    },
    primary: '#343f60',
    secondary: '#64748b',
    accent: '#3b82f6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },

  // Typografie
  fonts: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'JetBrains Mono, Menlo, Monaco, "Courier New", monospace',
  },

  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },

  // Border Radius
  radius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  },

  // Transitions
  transitions: {
    fast: '150ms ease-in-out',
    default: '200ms ease-in-out',
    slow: '300ms ease-in-out',
  },

  // Z-Index Layers
  zIndex: {
    dropdown: 10,
    sticky: 20,
    fixed: 30,
    overlay: 40,
    modal: 50,
    popover: 60,
    tooltip: 70,
  },
} as const

// =============================================================================
// FEATURE FLAGS
// =============================================================================

export const FEATURES = {
  // Aktivierte Features
  aiChat: true,
  pwaInstall: true,
  darkMode: true,
  multiLanguage: false, // Nur Deutsch aktuell
  pushNotifications: true,
  offlineMode: true,

  // Beta Features
  beta: {
    voiceInput: false,
    routeOptimization: false,
    predictiveBooking: false,
  },

  // Maintenance
  maintenance: {
    enabled: false,
    message: '',
    allowedEmails: ['nexify.login@gmail.com'],
  },
} as const

// =============================================================================
// API ENDPOINTS
// =============================================================================

export const API = {
  // Interne APIs
  internal: {
    settings: '/api/settings',
    health: '/api/health',
    billing: '/api/billing-portal',
    team: '/api/team',
    bookings: '/api/bookings',
    chat: '/api/chat',
    email: '/api/email/send',
  },

  // Externe APIs
  external: {
    googleMaps: 'https://maps.googleapis.com/maps/api',
    stripe: 'https://api.stripe.com/v1',
    resend: 'https://api.resend.com',
    huggingface: 'https://api-inference.huggingface.co',
  },

  // Cron Jobs
  cron: {
    botMonitor: '/api/cron/bot-monitor',
    autoFix: '/api/cron/auto-fix',
    optimize: '/api/cron/optimize',
    promptOptimize: '/api/cron/prompt-optimize',
    selfHeal: '/api/cron/self-heal',
  },
} as const

// =============================================================================
// VALIDATION RULES
// =============================================================================

export const VALIDATION = {
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: false,
  },

  phone: {
    pattern: /^(\+49|0)[1-9]\d{6,14}$/,
    placeholder: '+49 XXX XXXXXXXX',
  },

  iban: {
    pattern: /^DE\d{2}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{2}$/i,
    placeholder: 'DE XX XXXX XXXX XXXX XXXX XX',
  },

  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },

  slug: {
    pattern: /^[a-z0-9-]+$/,
    minLength: 3,
    maxLength: 50,
  },
} as const

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Formatiert einen Betrag als deutsche Währung
 */
export function formatCurrency(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
  }).format(amount)
}

/**
 * Formatiert ein Datum nach deutschem Standard
 */
export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...options,
  }).format(d)
}

/**
 * Formatiert eine Telefonnummer nach DIN 5008
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('49')) {
    return `+49 ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`
  }
  if (cleaned.startsWith('0')) {
    return `+49 ${cleaned.slice(1, 4)} ${cleaned.slice(4)}`
  }
  return phone
}

/**
 * Prüft ob ein Feature aktiviert ist
 */
export function isFeatureEnabled(feature: keyof typeof FEATURES): boolean {
  return FEATURES[feature] === true
}

/**
 * Gibt die Tarif-Limits für einen Plan zurück
 */
export function getTariffLimits(plan: keyof typeof TARIFFS) {
  return TARIFFS[plan]?.limits || TARIFFS.starter.limits
}

/**
 * Prüft ob ein Limit erreicht ist
 */
export function isLimitReached(plan: keyof typeof TARIFFS, resource: 'drivers' | 'vehicles' | 'bookingsPerMonth', current: number): boolean {
  const limit = getTariffLimits(plan)[resource]
  if (limit === -1) return false // Unbegrenzt
  return current >= limit
}

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  ENV,
  APP,
  COMPANY,
  SUPABASE,
  TARIFFS,
  DESIGN,
  FEATURES,
  API,
  VALIDATION,
  formatCurrency,
  formatDate,
  formatPhone,
  isFeatureEnabled,
  getTariffLimits,
  isLimitReached,
}
