/**
 * MYDISPATCH VIDEO CALL SYSTEM
 *
 * Zentraler Export für das Video-Call-System
 *
 * Features:
 * - WebRTC-basierte Video-Anrufe
 * - Kamera an/aus
 * - Mikrofon stumm/laut
 * - Supabase Signaling
 */

// Video Call Manager
export {
  VideoCallManager,
  type VideoCallOptions,
  type VideoCallEvents
} from './video-call';
