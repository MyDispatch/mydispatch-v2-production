/**
 * MYDISPATCH KOMMUNIKATIONSSYSTEM - Typen & Interfaces
 *
 * Vollständiges Typsystem für:
 * - Fahrer ↔ Zentrale (während Dienstzeit)
 * - Fahrer ↔ Kunde (1h vor/nach Fahrt mit DSGVO-Zustimmung)
 * - Zentrale ↔ Kunde (jederzeit)
 */

// =============================================================================
// KOMMUNIKATIONS-TYPEN
// =============================================================================

export type ParticipantType = 'driver' | 'dispatcher' | 'customer'

export type MessageType =
  | 'text'
  | 'file'
  | 'image'
  | 'audio'
  | 'system'
  | 'status_update'
  | 'location'

export type ConversationType =
  | 'driver_dispatcher'  // Fahrer ↔ Zentrale
  | 'driver_customer'    // Fahrer ↔ Kunde (buchungsbezogen)
  | 'dispatcher_customer' // Zentrale ↔ Kunde

export type ChatPermission =
  | 'always'           // Immer erlaubt (Dispatcher)
  | 'during_shift'     // Nur während Dienstzeit (Fahrer-Zentrale)
  | 'booking_window'   // 1h vor/nach Fahrt (Kunde-Fahrer)

// =============================================================================
// DSGVO CONSENT
// =============================================================================

export interface ChatConsent {
  id: string
  user_id: string
  user_type: ParticipantType
  booking_id: string
  consent_given: boolean
  consent_date: string
  consent_text: string
  ip_address?: string
  expires_at: string
}

export interface ConsentDialogProps {
  bookingId: string
  userId: string
  userType: ParticipantType
  partnerName: string
  onAccept: () => void
  onDecline: () => void
}

// =============================================================================
// KONVERSATIONEN
// =============================================================================

export interface Conversation {
  id: string
  company_id: string
  conversation_type: ConversationType
  participant_1_type: ParticipantType
  participant_1_id: string
  participant_2_type: ParticipantType
  participant_2_id: string
  booking_id?: string | null
  is_active: boolean
  last_message_at?: string
  created_at: string
  updated_at: string
}

export interface ConversationWithDetails extends Conversation {
  participant_1_name?: string
  participant_2_name?: string
  unread_count: number
  last_message?: ChatMessage
}

// =============================================================================
// NACHRICHTEN
// =============================================================================

export interface ChatMessage {
  id: string
  conversation_id: string
  sender_type: ParticipantType
  sender_id: string
  sender_name?: string
  message: string
  message_type: MessageType
  attachment_url?: string
  attachment_type?: 'file' | 'image' | 'audio' | 'document'
  attachment_name?: string
  audio_duration?: number
  is_read: boolean
  read_at?: string
  created_at: string
}

export interface SendMessageParams {
  conversationId: string
  senderType: ParticipantType
  senderId: string
  senderName?: string
  message: string
  messageType: MessageType
  attachmentUrl?: string
  attachmentType?: string
  attachmentName?: string
  audioDuration?: number
}

// =============================================================================
// CHAT WINDOW ZEITFENSTER
// =============================================================================

export interface ChatWindowConfig {
  type: ConversationType
  // Fahrer-Zentrale: Während Schicht
  shiftRequired?: boolean
  // Kunde-Fahrer: Zeitfenster um Buchung
  minutesBefore?: number  // 60 Minuten vor Fahrt
  minutesAfter?: number   // 60 Minuten nach Fahrt
  // DSGVO-Zustimmung erforderlich
  consentRequired?: boolean
}

export const CHAT_WINDOW_CONFIG: Record<ConversationType, ChatWindowConfig> = {
  driver_dispatcher: {
    type: 'driver_dispatcher',
    shiftRequired: true,
    consentRequired: false,
  },
  driver_customer: {
    type: 'driver_customer',
    minutesBefore: 60,
    minutesAfter: 60,
    consentRequired: true,
  },
  dispatcher_customer: {
    type: 'dispatcher_customer',
    shiftRequired: false,
    consentRequired: false,
  },
}

// =============================================================================
// DSGVO TEXTE
// =============================================================================

export const DSGVO_CONSENT_TEXT = {
  title: 'Chat-Zustimmung erforderlich',
  description: `
    Um mit dem Fahrer/Kunden kommunizieren zu können, benötigen wir Ihre Einwilligung
    gemäß Art. 6 Abs. 1 lit. a DSGVO.
  `,
  details: `
    • Die Chat-Kommunikation ist auf das Zeitfenster von 1 Stunde vor bis 1 Stunde nach der Fahrt beschränkt.
    • Alle Nachrichten werden verschlüsselt übertragen und gespeichert.
    • Nach Ablauf des Zeitfensters wird der Chat automatisch archiviert.
    • Sie können die Zustimmung jederzeit widerrufen.
    • Die Daten werden nach 90 Tagen automatisch gelöscht.
  `,
  checkbox: 'Ich stimme der temporären Speicherung meiner Chat-Nachrichten zu.',
  accept: 'Zustimmen & Chat öffnen',
  decline: 'Ablehnen',
  legal: 'Weitere Informationen finden Sie in unserer Datenschutzerklärung.',
}

// =============================================================================
// CHAT STATUS
// =============================================================================

export interface ChatStatus {
  canChat: boolean
  reason?: string
  timeRemaining?: number // Minuten bis Chat-Fenster schließt
  requiresConsent?: boolean
  consentGiven?: boolean
}

export interface ShiftStatus {
  isActive: boolean
  shiftId?: string
  shiftStart?: string
  shiftEnd?: string
  status?: 'active' | 'break' | 'ended'
}

// =============================================================================
// HILFSFUNKTIONEN TYPEN
// =============================================================================

export interface ChatPermissionResult {
  allowed: boolean
  reason: string
  expiresAt?: Date
}

export interface FileUploadResult {
  success: boolean
  url?: string
  error?: string
  fileName?: string
  fileType?: string
  fileSize?: number
}
