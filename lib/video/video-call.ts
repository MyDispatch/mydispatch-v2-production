'use client'

/**
 * MYDISPATCH VIDEO CALL SYSTEM
 *
 * WebRTC-basierte Video-Chat-Lösung
 * Open Source, keine externe Abhängigkeit
 *
 * Features:
 * - Video und Audio
 * - Kamera/Mikrofon stummschaltbar
 * - Peer-to-Peer über Supabase Signaling
 * - Bildschirmfreigabe
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// =============================================================================
// TYPEN
// =============================================================================

export interface CallParticipant {
  id: string
  name: string
  type: 'driver' | 'dispatcher' | 'customer'
  isVideoEnabled: boolean
  isAudioEnabled: boolean
}

export interface CallState {
  status: 'idle' | 'calling' | 'ringing' | 'connected' | 'ended'
  localStream: MediaStream | null
  remoteStream: MediaStream | null
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  duration: number
  error: string | null
}

export interface CallConfig {
  video: boolean
  audio: boolean
  iceServers?: RTCIceServer[]
}

// =============================================================================
// STUN/TURN SERVER (Kostenlose öffentliche Server)
// =============================================================================

const DEFAULT_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
  // OpenRelay TURN Server (kostenlos, limitiert)
  {
    urls: 'turn:openrelay.metered.ca:80',
    username: 'openrelayproject',
    credential: 'openrelayproject',
  },
  {
    urls: 'turn:openrelay.metered.ca:443',
    username: 'openrelayproject',
    credential: 'openrelayproject',
  },
]

// =============================================================================
// VIDEO CALL HOOK
// =============================================================================

export function useVideoCall(
  callerId: string,
  callerType: 'driver' | 'dispatcher' | 'customer',
  callerName: string,
  companyId: string
) {
  const [callState, setCallState] = useState<CallState>({
    status: 'idle',
    localStream: null,
    remoteStream: null,
    isVideoEnabled: true,
    isAudioEnabled: true,
    duration: 0,
    error: null,
  })

  const [incomingCall, setIncomingCall] = useState<{
    callId: string
    caller: CallParticipant
  } | null>(null)

  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const supabase = useMemo(() => createClient(), [])
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const durationTimer = useRef<NodeJS.Timeout | null>(null)
  const currentCallId = useRef<string | null>(null)

  const endCall = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current = null

    peerConnection.current?.close()
    peerConnection.current = null

    if (durationTimer.current) {
      clearInterval(durationTimer.current)
      durationTimer.current = null
    }

    setCallState({
      status: 'ended',
      localStream: null,
      remoteStream: null,
      isVideoEnabled: true,
      isAudioEnabled: true,
      duration: 0,
      error: null,
    })
    setIncomingCall(null)

    setTimeout(() => {
      setCallState((prev) => ({ ...prev, status: 'idle' }))
    }, 2000)
  }, [])

  const startDurationTimer = useCallback(() => {
    durationTimer.current = setInterval(() => {
      setCallState((prev) => ({ ...prev, duration: prev.duration + 1 }))
    }, 1000)
  }, [])

  // Channel für Signaling initialisieren
  useEffect(() => {
    const channel = supabase.channel(`calls:${companyId}:${callerId}`)

    channel.on(
      'broadcast',
      { event: 'call_offer' },
      async (payload: {
        payload: { callId: string; caller: CallParticipant; offer: RTCSessionDescriptionInit }
      }) => {
        const { callId, caller, offer } = payload.payload
        setIncomingCall({ callId, caller })
        currentCallId.current = callId

        // Speichere Offer für spätere Annahme
        sessionStorage.setItem(`call_offer_${callId}`, JSON.stringify(offer))
      }
    )

    channel.on(
      'broadcast',
      { event: 'call_answer' },
      async (payload: { payload: { answer: RTCSessionDescriptionInit } }) => {
        const { answer } = payload.payload
        if (
          peerConnection.current &&
          peerConnection.current.signalingState === 'have-local-offer'
        ) {
          await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answer))
          setCallState((prev) => ({ ...prev, status: 'connected' }))
          startDurationTimer()
        }
      }
    )

    channel.on(
      'broadcast',
      { event: 'ice_candidate' },
      async (payload: { payload: { candidate: RTCIceCandidateInit | null } }) => {
        const { candidate } = payload.payload
        if (peerConnection.current && candidate) {
          await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate))
        }
      }
    )

    channel.on('broadcast', { event: 'call_end' }, () => {
      endCall()
    })

    channel.subscribe()
    channelRef.current = channel

    return () => {
      supabase.removeChannel(channel)
    }
  }, [companyId, callerId, supabase, startDurationTimer, endCall])

  // PeerConnection erstellen
  const createPeerConnection = useCallback(
    async (targetId: string): Promise<RTCPeerConnection> => {
      const pc = new RTCPeerConnection({
        iceServers: DEFAULT_ICE_SERVERS,
      })

      // ICE Kandidaten senden
      pc.onicecandidate = (event) => {
        if (event.candidate && channelRef.current) {
          supabase.channel(`calls:${companyId}:${targetId}`).send({
            type: 'broadcast',
            event: 'ice_candidate',
            payload: { candidate: event.candidate.toJSON() },
          })
        }
      }

      // Remote Stream empfangen
      pc.ontrack = (event) => {
        setCallState((prev) => ({
          ...prev,
          remoteStream: event.streams[0],
        }))
      }

      // Connection State
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          endCall()
        }
      }

      // Lokalen Stream hinzufügen
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!)
        })
      }

      peerConnection.current = pc
      return pc
    },
    [companyId, supabase, endCall]
  )

  // Lokalen Stream starten
  const startLocalStream = useCallback(async (config: CallConfig) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: config.video,
        audio: config.audio,
      })
      localStreamRef.current = stream
      setCallState((prev) => ({
        ...prev,
        localStream: stream,
        isVideoEnabled: config.video,
        isAudioEnabled: config.audio,
      }))
      return stream
    } catch (error) {
      console.error('Fehler beim Zugriff auf Kamera/Mikrofon:', error)
      setCallState((prev) => ({
        ...prev,
        error: 'Kamera oder Mikrofon nicht verfügbar',
      }))
      return null
    }
  }, [])

  // Anruf starten
  const startCall = useCallback(
    async (
      targetId: string,
      _targetType: 'driver' | 'dispatcher' | 'customer',
      config: CallConfig = { video: true, audio: true }
    ) => {
      setCallState((prev) => ({ ...prev, status: 'calling', error: null }))

      // Lokalen Stream starten
      await startLocalStream(config)

      // PeerConnection erstellen
      const pc = await createPeerConnection(targetId)

      // Lokalen Stream starten
      await startLocalStream(config)

      // PeerConnection erstellen
      const pc = await createPeerConnection(incomingCall.caller.id)

      // Gespeichertes Offer laden
      const storedOffer = sessionStorage.getItem(`call_offer_${incomingCall.callId}`)
      if (storedOffer) {
        const offer = JSON.parse(storedOffer)
        await pc.setRemoteDescription(new RTCSessionDescription(offer))
        sessionStorage.removeItem(`call_offer_${incomingCall.callId}`)
      }

      // Answer erstellen
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      // Answer senden
      await supabase.channel(`calls:${companyId}:${incomingCall.caller.id}`).send({
        type: 'broadcast',
        event: 'call_answer',
        payload: { answer: { type: answer.type, sdp: answer.sdp } },
      })

      setIncomingCall(null)
      startDurationTimer()
    },
    [incomingCall, companyId, createPeerConnection, startLocalStream, supabase, startDurationTimer]
  )

  // Anruf ablehnen
  const rejectCall = useCallback(() => {
    if (!incomingCall) return

    supabase.channel(`calls:${companyId}:${incomingCall.caller.id}`).send({
      type: 'broadcast',
      event: 'call_end',
      payload: { reason: 'rejected' },
    })

    setIncomingCall(null)
  }, [incomingCall, companyId, supabase])

  // Anruf beenden
  const endCall = useCallback(() => {
    // Lokalen Stream stoppen
    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current = null

    // PeerConnection schließen
    peerConnection.current?.close()
    peerConnection.current = null

    // Timer stoppen
    if (durationTimer.current) {
      clearInterval(durationTimer.current)
      durationTimer.current = null
    }

    // Status zurücksetzen
    setCallState({
      status: 'ended',
      localStream: null,
      remoteStream: null,
      isVideoEnabled: true,
      isAudioEnabled: true,
      duration: 0,
      error: null,
    })
    setIncomingCall(null)

    // Nach kurzer Zeit auf idle
    setTimeout(() => {
      setCallState((prev) => ({ ...prev, status: 'idle' }))
    }, 2000)
  }, [])

  // Video an/aus
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setCallState((prev) => ({ ...prev, isVideoEnabled: videoTrack.enabled }))
      }
    }
  }, [])

  // Audio an/aus
  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setCallState((prev) => ({ ...prev, isAudioEnabled: audioTrack.enabled }))
      }
    }
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      endCall()
    }
  }, [endCall])

  return {
    callState,
    incomingCall,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleVideo,
    toggleAudio,
  }
}

// =============================================================================
// DURATION FORMATTER
// =============================================================================

export function formatCallDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}
