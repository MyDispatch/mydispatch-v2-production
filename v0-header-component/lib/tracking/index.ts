/**
 * MYDISPATCH GPS TRACKING SYSTEM
 *
 * Zentraler Export für das GPS-Tracking-System
 * Re-exportiert aus dem Hauptprojekt
 *
 * Features:
 * - Echtzeit-GPS-Tracking für Fahrer
 * - Flotten-Übersicht für Dashboard
 * - Supabase Broadcast für Live-Updates
 * - Datenbank-Persistierung
 */

// GPS Tracker Klasse - Re-export aus Hauptprojekt
export {
  GpsTracker,
  type GpsPosition,
  type GpsTrackerOptions
} from '../../../lib/tracking/gps-tracker';

// React Hooks - Re-export aus Hauptprojekt
export {
  useGpsTracking,
  useFleetTracking,
  type FleetPosition
} from '../../../lib/tracking/hooks';
