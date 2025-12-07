/**
 * MYDISPATCH KOMMUNIKATIONSSYSTEM - Chat Permissions Service
 *
 * Logik für:
 * - Prüfung ob Chat erlaubt ist
 * - Zeitfenster-Berechnung
 * - Schicht-Status-Prüfung
 * - DSGVO-Consent-Prüfung
 */

import { createClient } from '@/lib/supabase/client'
import {
  ChatStatus,
  ShiftStatus,
  ChatPermissionResult,
  ConversationType,
  ParticipantType,
  CHAT_WINDOW_CONFIG,
  ChatConsent
} from './types'
import { differenceInMinutes, addMinutes, isBefore, isAfter } from 'date-fns'

// =============================================================================
// HAUPT-PERMISSION-PRÜFUNG
// =============================================================================

export async function checkChatPermission(
  conversationType: ConversationType,
  userId: string,
  userType: ParticipantType,
  bookingId?: string,
  bookingPickupTime?: Date
): Promise<ChatPermissionResult> {
  const config = CHAT_WINDOW_CONFIG[conversationType]

  // Dispatcher kann immer schreiben
  if (userType === 'dispatcher') {
    return { allowed: true, reason: 'Dispatcher hat immer Zugriff' }
  }

  // Fahrer-Zentrale: Schicht erforderlich
  if (conversationType === 'driver_dispatcher' && config.shiftRequired) {
    const shiftStatus = await checkDriverShift(userId)
    if (!shiftStatus.isActive) {
      return {
        allowed: false,
        reason: 'Chat nur während aktiver Dienstzeit verfügbar'
      }
    }
    return { allowed: true, reason: 'Fahrer ist im Dienst' }
  }

  // Kunde-Fahrer: Zeitfenster + DSGVO
  if (conversationType === 'driver_customer') {
    if (!bookingId || !bookingPickupTime) {
      return {
        allowed: false,
        reason: 'Keine aktive Buchung für Chat gefunden'
      }
    }

    // Zeitfenster prüfen
    const windowResult = checkTimeWindow(bookingPickupTime, config.minutesBefore!, config.minutesAfter!)
    if (!windowResult.allowed) {
      return windowResult
    }

    // DSGVO-Consent prüfen
    if (config.consentRequired) {
      const consent = await checkConsent(userId, bookingId)
      if (!consent) {
        return {
          allowed: false,
          reason: 'DSGVO-Zustimmung erforderlich'
        }
      }
    }

    return {
      allowed: true,
      reason: 'Chat-Fenster aktiv',
      expiresAt: windowResult.expiresAt
    }
  }

  // Default: erlaubt
  return { allowed: true, reason: 'Chat verfügbar' }
}

// =============================================================================
// SCHICHT-STATUS
// =============================================================================

export async function checkDriverShift(driverId: string): Promise<ShiftStatus> {
  const supabase = createClient()

  try {
    const { data: shift, error } = await supabase
      .from('driver_shifts')
      .select('id, status, shift_start, shift_end')
      .eq('driver_id', driverId)
      .in('status', ['active', 'break'])
      .order('shift_start', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error || !shift) {
      return { isActive: false }
    }

    const now = new Date()
    const shiftStart = new Date(shift.shift_start)
    const shiftEnd = shift.shift_end ? new Date(shift.shift_end) : null

    // Prüfe ob Schicht aktiv
    if (isBefore(shiftStart, now) && (!shiftEnd || isAfter(shiftEnd, now))) {
      return {
        isActive: true,
        shiftId: shift.id,
        shiftStart: shift.shift_start,
        shiftEnd: shift.shift_end,
        status: shift.status
      }
    }

    return { isActive: false }
  } catch (error) {
    console.error('Error checking driver shift:', error)
    return { isActive: false }
  }
}

// =============================================================================
// ZEITFENSTER-PRÜFUNG
// =============================================================================

export function checkTimeWindow(
  pickupTime: Date,
  minutesBefore: number,
  minutesAfter: number
): ChatPermissionResult {
  const now = new Date()

  // Chat-Fenster Start: X Minuten vor Abholung
  const windowStart = addMinutes(pickupTime, -minutesBefore)

  // Chat-Fenster Ende: X Minuten nach Abholung
  const windowEnd = addMinutes(pickupTime, minutesAfter)

  // Vor dem Zeitfenster
  if (isBefore(now, windowStart)) {
    const minutesUntil = differenceInMinutes(windowStart, now)
    return {
      allowed: false,
      reason: `Chat öffnet in ${minutesUntil} Minuten (${minutesBefore} Min. vor der Fahrt)`
    }
  }

  // Nach dem Zeitfenster
  if (isAfter(now, windowEnd)) {
    return {
      allowed: false,
      reason: 'Chat-Fenster ist abgelaufen'
    }
  }

  // Innerhalb des Zeitfensters
  const minutesRemaining = differenceInMinutes(windowEnd, now)
  return {
    allowed: true,
    reason: `Chat aktiv (noch ${minutesRemaining} Minuten)`,
    expiresAt: windowEnd
  }
}

// =============================================================================
// DSGVO CONSENT
// =============================================================================

export async function checkConsent(
  userId: string,
  bookingId: string
): Promise<ChatConsent | null> {
  const supabase = createClient()

  try {
    const { data, error } = await supabase
      .from('chat_consents')
      .select('*')
      .eq('user_id', userId)
      .eq('booking_id', bookingId)
      .eq('consent_given', true)
      .gte('expires_at', new Date().toISOString())
      .maybeSingle()

    if (error) {
      console.error('Error checking consent:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Error checking consent:', error)
    return null
  }
}

export async function saveConsent(
  userId: string,
  userType: ParticipantType,
  bookingId: string,
  consentGiven: boolean,
  ipAddress?: string
): Promise<boolean> {
  const supabase = createClient()

  const consentText = `
    Ich stimme der temporären Speicherung meiner Chat-Nachrichten im Rahmen
    der Buchung zu. Die Kommunikation ist auf das Zeitfenster von 1 Stunde
    vor bis 1 Stunde nach der Fahrt beschränkt. Nach 90 Tagen werden die
    Daten automatisch gelöscht.
  `.trim()

  // Ablauf: 24 Stunden nach Consent (überdeckt jede normale Fahrt)
  const expiresAt = addMinutes(new Date(), 24 * 60)

  try {
    const { error } = await supabase
      .from('chat_consents')
      .upsert({
        user_id: userId,
        user_type: userType,
        booking_id: bookingId,
        consent_given: consentGiven,
        consent_date: new Date().toISOString(),
        consent_text: consentText,
        ip_address: ipAddress,
        expires_at: expiresAt.toISOString()
      }, {
        onConflict: 'user_id,booking_id'
      })

    if (error) {
      console.error('Error saving consent:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Error saving consent:', error)
    return false
  }
}

// =============================================================================
// CHAT STATUS AGGREGIERT
// =============================================================================

export async function getChatStatus(
  conversationType: ConversationType,
  userId: string,
  userType: ParticipantType,
  bookingId?: string,
  bookingPickupTime?: Date
): Promise<ChatStatus> {
  const config = CHAT_WINDOW_CONFIG[conversationType]
  const permission = await checkChatPermission(
    conversationType,
    userId,
    userType,
    bookingId,
    bookingPickupTime
  )

  if (!permission.allowed) {
    // Prüfe ob Consent fehlt
    if (config.consentRequired && bookingId) {
      const consent = await checkConsent(userId, bookingId)
      return {
        canChat: false,
        reason: permission.reason,
        requiresConsent: !consent,
        consentGiven: !!consent
      }
    }

    return {
      canChat: false,
      reason: permission.reason
    }
  }

  // Chat erlaubt - berechne verbleibende Zeit
  let timeRemaining: number | undefined
  if (permission.expiresAt) {
    timeRemaining = differenceInMinutes(permission.expiresAt, new Date())
  }

  return {
    canChat: true,
    timeRemaining,
    requiresConsent: false,
    consentGiven: true
  }
}
