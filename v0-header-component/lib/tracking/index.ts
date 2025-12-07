/**
 * MYDISPATCH GPS TRACKING SYSTEM
 *
 * Zentraler Export für das GPS-Tracking-System
 *
 * Features:
 * - Echtzeit-GPS-Tracking für Fahrer
 * - Flotten-Übersicht für Dashboard
 * - Supabase Broadcast für Live-Updates
 * - Datenbank-Persistierung
 */

// GPS Tracker Klasse
export {
  GpsTracker,
  type GpsPosition,
  type GpsTrackerOptions
} from './gps-tracker';

// React Hooks
export {
  useGpsTracking,
  useFleetTracking,
  type FleetPosition
} from './hooks';
