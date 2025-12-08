import { z } from 'zod'
import { StructuredLogger } from '@/lib/logging/structured-logger'

const logger = new StructuredLogger('ValidationSchemas')

/**
 * Common validation schemas used across the application
 */

// Auth Schemas
export const LoginSchema = z.object({
  email: z.string().email('Ungültige E-Mail Adresse'),
  password: z.string().min(6, 'Passwort muss mindestens 6 Zeichen lang sein'),
})

export const SignUpSchema = z.object({
  email: z.string().email('Ungültige E-Mail Adresse'),
  password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen lang sein'),
  confirmPassword: z.string(),
  companyName: z.string().min(2, 'Firmennamen muss mindestens 2 Zeichen lang sein'),
})

export const ResetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, 'Neues Passwort muss mindestens 8 Zeichen lang sein'),
  confirmPassword: z.string(),
})

// Company Schemas
export const CompanyUpdateSchema = z.object({
  name: z.string().min(2, 'Name muss mindestens 2 Zeichen lang sein').optional(),
  email: z.string().email('Ungültige E-Mail Adresse').optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  taxId: z.string().optional(),
  website: z.string().url('Ungültige Website URL').optional(),
})

// Booking Schemas
export const CreateBookingSchema = z.object({
  pickupLocation: z.string().min(3, 'Abholort muss angegeben werden'),
  pickupDate: z.string().datetime('Ungültiges Datum'),
  pickupTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Ungültiges Zeit-Format'),
  dropoffLocation: z.string().min(3, 'Zielort muss angegeben werden'),
  passengerName: z.string().min(2, 'Passagier-Name muss mindestens 2 Zeichen lang sein'),
  passengerPhone: z.string().regex(/^[\d\s\-\+]+$/, 'Ungültige Telefonnummer'),
  passengerEmail: z.string().email('Ungültige E-Mail Adresse').optional(),
  numberOfPassengers: z.number().int().min(1, 'Mindestens 1 Passagier').max(8, 'Maximal 8 Passagiere'),
  luggageCount: z.number().int().min(0).optional(),
  notes: z.string().max(500, 'Notizen dürfen maximal 500 Zeichen lang sein').optional(),
  specialRequirements: z.array(z.string()).optional(),
})

// Driver Schemas
export const CreateDriverSchema = z.object({
  firstName: z.string().min(2, 'Vorname muss mindestens 2 Zeichen lang sein'),
  lastName: z.string().min(2, 'Nachname muss mindestens 2 Zeichen lang sein'),
  email: z.string().email('Ungültige E-Mail Adresse'),
  phone: z.string().regex(/^[\d\s\-\+]+$/, 'Ungültige Telefonnummer'),
  licenseNumber: z.string().min(5, 'Fahrerlaubnis-Nummer ungültig'),
  licenseExpiry: z.string().datetime('Ungültiges Verfallsdatum'),
  licensingCountry: z.string().length(2, 'Ländercode muss 2 Zeichen lang sein'),
  insuranceNumber: z.string().optional(),
  insuranceExpiry: z.string().datetime('Ungültiges Verfallsdatum').optional(),
  certifications: z.array(z.string()).optional(),
  bankAccount: z.string().optional(),
  bankCode: z.string().optional(),
})

// Vehicle Schemas
export const CreateVehicleSchema = z.object({
  make: z.string().min(2, 'Hersteller muss angegeben werden'),
  model: z.string().min(2, 'Modell muss angegeben werden'),
  year: z.number().int().min(1990, 'Jahr muss 1990 oder später sein').max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(5, 'Kennzeichen ungültig'),
  vin: z.string().min(17, 'VIN ungültig').max(17),
  color: z.string().optional(),
  seats: z.number().int().min(1).max(8),
  registrationExpiry: z.string().datetime('Ungültiges Verfallsdatum'),
  insuranceExpiry: z.string().datetime('Ungültiges Verfallsdatum'),
  tuvExpiry: z.string().datetime('Ungültiges TÜV Verfallsdatum').optional(),
  mileage: z.number().int().min(0).optional(),
})

// Invoice Schemas
export const CreateInvoiceSchema = z.object({
  bookingId: z.string().uuid('Ungültige Buchungs-ID'),
  invoiceDate: z.string().datetime('Ungültiges Datum'),
  dueDate: z.string().datetime('Ungültiges Verfallsdatum'),
  items: z.array(
    z.object({
      description: z.string().min(3, 'Beschreibung erforderlich'),
      quantity: z.number().positive('Menge muss positiv sein'),
      unitPrice: z.number().positive('Preis muss positiv sein'),
      taxRate: z.number().min(0).max(100).optional(),
    })
  ),
  notes: z.string().optional(),
  terms: z.string().optional(),
})

// Pagination Schemas
export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

// Batch Operation Schemas
export const BatchDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'Mindestens eine ID erforderlich'),
})

/**
 * Validate data against a schema
 */
export function validateData<T>(schema: z.ZodSchema, data: unknown): { valid: boolean; data?: T; errors?: Record<string, string> } {
  try {
    const validated = schema.parse(data)
    return { valid: true, data: validated as T }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMap: Record<string, string> = {}
      error.errors.forEach((err) => {
        const path = err.path.join('.')
        errorMap[path] = err.message
      })
      return { valid: false, errors: errorMap }
    }

    logger.error('Validation error', { error })
    return {
      valid: false,
      errors: { _general: 'Validierungsfehler' },
    }
  }
}

/**
 * Sanitize input string
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/['"]/g, '`') // Replace quotes
    .substring(0, 10000) // Limit length
}

/**
 * Sanitize object recursively
 */
export function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized = { ...obj }

  Object.keys(sanitized).forEach((key) => {
    const value = sanitized[key]

    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value)
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value)
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) => (typeof item === 'string' ? sanitizeString(item) : item))
    }
  })

  return sanitized
}

/**
 * Validate and sanitize input
 */
export function validateAndSanitize<T extends Record<string, any>>(
  schema: z.ZodSchema,
  data: T
): { valid: boolean; data?: T; errors?: Record<string, string> } {
  // First validate
  const validation = validateData(schema, data)

  if (!validation.valid) {
    return validation
  }

  // Then sanitize
  const sanitized = sanitizeObject(validation.data as T)

  return { valid: true, data: sanitized }
}
