/**
 * MYDISPATCH VIDEO CALL SYSTEM
 *
 * Zentraler Export für das Video-Call-System
 * Re-exportiert aus dem Hauptprojekt
 *
 * Features:
 * - WebRTC-basierte Video-Anrufe
 * - Kamera an/aus
 * - Mikrofon stumm/laut
 * - Supabase Signaling
 */

// Video Call Hook - Re-export aus Hauptprojekt
export {
  useVideoCall,
  formatCallDuration,
  type CallParticipant,
  type CallState,
  type CallConfig
} from '../../../lib/video/video-call';
