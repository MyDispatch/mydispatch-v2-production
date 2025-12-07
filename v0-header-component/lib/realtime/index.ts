/**
 * MYDISPATCH REALTIME SYSTEM
 *
 * Zentraler Export für Echtzeit-Aktualisierungen
 *
 * Features:
 * - Automatische Daten-Aktualisierung ohne Buttons
 * - Supabase Realtime Subscriptions
 * - Optimierte Re-Renders
 * - Reconnection Handling
 */

export {
  useRealtimeData,
  useRealtimeBookings,
  useRealtimeMessages,
  useRealtimeVehicles,
  useRealtimeDrivers,
  useConnectionStatus,
  type RealtimeOptions,
  type ConnectionStatus
} from './realtime-hooks';
