/**
 * MYDISPATCH COMPANY CONFIGURATION
 * =================================
 * Zentrale Unternehmensdaten - Single Source of Truth
 *
 * Verwendung: import { COMPANY, formatCurrency, formatDate } from '@/lib/config/company'
 */

// Unternehmensdaten
export const COMPANY = {
  // Firma
  name: 'RideHub Solutions',
  legalForm: 'Einzelunternehmen',
  owner: 'Ibrahim SIMSEK',

  // Adresse (DIN 5008)
  street: 'Ensbachmühle 4',
  zip: '94571',
  city: 'Schaufling',
  country: 'Deutschland',
  countryCode: 'DE',

  // Kontakt
  phone: '+49 170 8004423',
  phoneDisplay: '0170 8004423',
  email: 'info@my-dispatch.de',
  supportEmail: 'support@my-dispatch.de',
  datenschutzEmail: 'datenschutz@my-dispatch.de',

  // Web
  domain: 'my-dispatch.de',
  url: 'https://my-dispatch.de',

  // Öffnungszeiten
  businessHours: 'Mo–Fr: 09:00–17:00 Uhr',

  // Rechtliches
  ustIdNr: '', // Umsatzsteuer-ID wenn vorhanden
  handelsregister: '', // Handelsregisternummer wenn vorhanden
  gerichtsstand: 'Deggendorf',

  // Branding
  productName: 'MyDispatch',
  tagline: 'Die moderne Dispositionssoftware für Taxi, Mietwagen und Chauffeur-Unternehmen',
  madeIn: 'Made in Germany',
} as const

// Tarife
export const PRICING = {
  starter: {
    name: 'Starter',
    priceMonthly: 39,
    priceYearly: 374, // 20% Rabatt
    drivers: 3,
    vehicles: 3,
    features: [
      'Bis zu 3 Fahrer',
      'Bis zu 3 Fahrzeuge',
      'Unbegrenzte Buchungen',
      'Rechnungserstellung',
      'E-Mail-Support',
    ],
  },
  business: {
    name: 'Business',
    priceMonthly: 99,
    priceYearly: 950, // 20% Rabatt
    drivers: 'unbegrenzt',
    vehicles: 'unbegrenzt',
    features: [
      'Unbegrenzte Fahrer',
      'Unbegrenzte Fahrzeuge',
      'Unbegrenzte Buchungen',
      'Alle Starter-Features',
      'KI-Disposition',
      'Fahrer-App',
      'Kunden-Portal',
      'Prioritäts-Support',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    priceMonthly: null, // Individuell
    priceYearly: null,
    drivers: 'unbegrenzt',
    vehicles: 'unbegrenzt',
    features: [
      'Alle Business-Features',
      'Persönlicher Account Manager',
      'SLA-Garantie (99,9 %)',
      'On-Premise möglich',
      'API-Zugang',
      'White-Label-Option',
      'Schulungen vor Ort',
    ],
  },
} as const

// Deutsche Formatierung nach DIN 5008
export const LOCALE = {
  code: 'de-DE',
  currency: 'EUR',
  currencySymbol: '€',
  decimalSeparator: ',',
  thousandsSeparator: '.',
  dateFormat: 'dd.MM.yyyy',
  timeFormat: 'HH:mm',
  dateTimeFormat: 'dd.MM.yyyy, HH:mm',
} as const

/**
 * Formatiert eine Zahl als deutsche Währung nach DIN 5008
 * @example formatCurrency(1234.56) => "1.234,56 €"
 */
export function formatCurrency(amount: number, showSymbol = true): string {
  const formatted = new Intl.NumberFormat(LOCALE.code, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: LOCALE.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

  return formatted
}

/**
 * Formatiert ein Datum nach deutschem Standard (DIN 5008)
 * @example formatDate(new Date()) => "07.12.2025"
 */
export function formatDate(date: Date | string, includeTime = false): string {
  const d = typeof date === 'string' ? new Date(date) : date

  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }

  if (includeTime) {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }

  return new Intl.DateTimeFormat(LOCALE.code, options).format(d)
}

/**
 * Formatiert eine Telefonnummer nach DIN 5008
 * @example formatPhone("+4917012345678") => "+49 170 12345678"
 */
export function formatPhone(phone: string): string {
  // Entferne alle nicht-numerischen Zeichen außer +
  const cleaned = phone.replace(/[^\d+]/g, '')

  if (cleaned.startsWith('+49')) {
    const local = cleaned.slice(3)
    // Formatierung: +49 XXX XXXXXXX
    if (local.length >= 10) {
      return `+49 ${local.slice(0, 3)} ${local.slice(3)}`
    }
  }

  return phone
}

/**
 * Formatiert eine Postadresse nach DIN 5008
 */
export function formatAddress(
  street: string,
  zip: string,
  city: string,
  country?: string
): string[] {
  const lines = [street, `${zip} ${city}`]
  if (country && country !== 'Deutschland') {
    lines.push(country)
  }
  return lines
}

/**
 * Copyright-Text mit aktuellem Jahr
 */
export function getCopyright(): string {
  const year = new Date().getFullYear()
  return `© ${year} ${COMPANY.domain} by ${COMPANY.name}`
}

/**
 * Formatiert einen Preis für die Anzeige
 * @example formatPrice(99) => "99 €/Monat"
 */
export function formatPrice(
  priceMonthly: number | null,
  period: 'monthly' | 'yearly' = 'monthly'
): string {
  if (priceMonthly === null) {
    return 'Auf Anfrage'
  }

  const suffix = period === 'monthly' ? '/Monat' : '/Jahr'
  return `${formatCurrency(priceMonthly)}${suffix}`
}
