/**
 * MYDISPATCH KOMMUNIKATIONSSYSTEM - Zentrale Exports
 *
 * Alle Kommunikationskomponenten und -funktionen
 */

// Typen
export * from './types'

// Permission Service
export {
  checkChatPermission,
  checkDriverShift,
  checkTimeWindow,
  checkConsent,
  saveConsent,
  getChatStatus
} from './chat-permissions'

// Komponenten werden direkt importiert
// import { CommunicationHub } from '@/components/communication/CommunicationHub'
// import { ChatConsentDialog } from '@/components/communication/ChatConsentDialog'
// import { ChatWidget } from '@/components/communication/ChatWidget'
// import { DriverDispatcherChat } from '@/components/communication/DriverDispatcherChat'
// import { CustomerDriverChat } from '@/components/communication/CustomerDriverChat'
