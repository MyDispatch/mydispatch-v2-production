"use client"

/**
 * MYDISPATCH VIDEO CALL KOMPONENTE
 *
 * Vollständige Video-Chat UI mit:
 * - Lokales und Remote Video
 * - Kamera/Mikrofon Controls
 * - Anruf-Anzeige und Annahme
 * - Dauer-Anzeige
 */

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  PhoneIncoming,
  X,
  User,
  Maximize2,
  Minimize2
} from "lucide-react"
import { useVideoCall, formatCallDuration, CallParticipant } from "@/lib/video/video-call"
import { cn } from "@/lib/utils"
import { useState } from "react"

// =============================================================================
// TYPEN
// =============================================================================

interface VideoCallProps {
  userId: string
  userType: 'driver' | 'dispatcher' | 'customer'
  userName: string
  companyId: string
  className?: string
  // Für direkten Anruf
  targetId?: string
  targetType?: 'driver' | 'dispatcher' | 'customer'
  autoStart?: boolean
}

// =============================================================================
// VIDEO ELEMENT
// =============================================================================

function VideoElement({
  stream,
  muted = false,
  mirror = false,
  className
}: {
  stream: MediaStream | null
  muted?: boolean
  mirror?: boolean
  className?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  if (!stream) {
    return (
      <div className={cn(
        "bg-muted flex items-center justify-center",
        className
      )}>
        <User className="w-16 h-16 text-muted-foreground" />
      </div>
    )
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={cn(
        "object-cover",
        mirror && "scale-x-[-1]",
        className
      )}
    />
  )
}

// =============================================================================
// INCOMING CALL DIALOG
// =============================================================================

function IncomingCallDialog({
  caller,
  onAccept,
  onReject
}: {
  caller: CallParticipant
  onAccept: () => void
  onReject: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <Card className="w-[350px] animate-pulse">
        <CardContent className="p-6 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
            <PhoneIncoming className="w-10 h-10 text-primary animate-bounce" />
          </div>

          <h3 className="text-xl font-semibold mb-1">Eingehender Anruf</h3>
          <p className="text-muted-foreground mb-6">{caller.name}</p>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="destructive"
              size="lg"
              className="w-14 h-14 rounded-full"
              onClick={onReject}
            >
              <PhoneOff className="w-6 h-6" />
            </Button>

            <Button
              variant="default"
              size="lg"
              className="w-14 h-14 rounded-full bg-green-600 hover:bg-green-700"
              onClick={onAccept}
            >
              <Phone className="w-6 h-6" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// =============================================================================
// HAUPTKOMPONENTE
// =============================================================================

export function VideoCall({
  userId,
  userType,
  userName,
  companyId,
  targetId,
  targetType,
  autoStart = false,
  className
}: VideoCallProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  const {
    callState,
    incomingCall,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleVideo,
    toggleAudio
  } = useVideoCall(userId, userType, userName, companyId)

  // Auto-Start wenn Target angegeben
  useEffect(() => {
    if (autoStart && targetId && targetType && callState.status === 'idle') {
      startCall(targetId, targetType)
    }
  }, [autoStart, targetId, targetType, callState.status, startCall])

  // Incoming Call Dialog
  if (incomingCall) {
    return (
      <IncomingCallDialog
        caller={incomingCall.caller}
        onAccept={() => acceptCall()}
        onReject={rejectCall}
      />
    )
  }

  // Idle State - Anruf-Button
  if (callState.status === 'idle') {
    if (!targetId || !targetType) return null

    return (
      <Button
        onClick={() => startCall(targetId, targetType)}
        className="gap-2"
        variant="outline"
      >
        <Video className="w-4 h-4" />
        Videoanruf starten
      </Button>
    )
  }

  // Calling State
  if (callState.status === 'calling') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
        <Card className="w-[350px]">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <Phone className="w-10 h-10 text-primary animate-pulse" />
            </div>

            <h3 className="text-xl font-semibold mb-1">Anruf wird aufgebaut...</h3>
            <p className="text-muted-foreground mb-6">Bitte warten</p>

            <Button
              variant="destructive"
              size="lg"
              className="w-14 h-14 rounded-full"
              onClick={endCall}
            >
              <PhoneOff className="w-6 h-6" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Connected State - Vollständige Video UI
  if (callState.status === 'connected') {
    return (
      <div className={cn(
        "fixed z-50 flex flex-col bg-black",
        isFullscreen ? "inset-0" : "bottom-4 right-4 w-[400px] h-[300px] rounded-xl overflow-hidden shadow-2xl",
        className
      )}>
        {/* Remote Video (groß) */}
        <div className="flex-1 relative">
          <VideoElement
            stream={callState.remoteStream}
            className="w-full h-full"
          />

          {/* Local Video (klein, oben rechts) */}
          <div className="absolute top-4 right-4 w-32 h-24 rounded-lg overflow-hidden border-2 border-white shadow-lg">
            <VideoElement
              stream={callState.localStream}
              muted
              mirror
              className="w-full h-full"
            />
          </div>

          {/* Duration Badge */}
          <Badge
            variant="secondary"
            className="absolute top-4 left-4"
          >
            {formatCallDuration(callState.duration)}
          </Badge>

          {/* Fullscreen Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 left-1/2 -translate-x-1/2 text-white hover:bg-white/20"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </Button>
        </div>

        {/* Controls */}
        <div className="bg-black/80 p-4">
          <div className="flex items-center justify-center gap-4">
            {/* Mikrofon */}
            <Button
              variant={callState.isAudioEnabled ? "secondary" : "destructive"}
              size="lg"
              className="w-12 h-12 rounded-full"
              onClick={toggleAudio}
            >
              {callState.isAudioEnabled ? (
                <Mic className="w-5 h-5" />
              ) : (
                <MicOff className="w-5 h-5" />
              )}
            </Button>

            {/* Auflegen */}
            <Button
              variant="destructive"
              size="lg"
              className="w-14 h-14 rounded-full"
              onClick={endCall}
            >
              <PhoneOff className="w-6 h-6" />
            </Button>

            {/* Kamera */}
            <Button
              variant={callState.isVideoEnabled ? "secondary" : "destructive"}
              size="lg"
              className="w-12 h-12 rounded-full"
              onClick={toggleVideo}
            >
              {callState.isVideoEnabled ? (
                <Video className="w-5 h-5" />
              ) : (
                <VideoOff className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Ended State
  if (callState.status === 'ended') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
        <Card className="w-[350px]">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <PhoneOff className="w-10 h-10 text-muted-foreground" />
            </div>

            <h3 className="text-xl font-semibold mb-1">Anruf beendet</h3>
            <p className="text-muted-foreground">
              Dauer: {formatCallDuration(callState.duration)}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}

// =============================================================================
// CALL BUTTON KOMPONENTE
// =============================================================================

interface CallButtonProps {
  userId: string
  userType: 'driver' | 'dispatcher' | 'customer'
  userName: string
  companyId: string
  targetId: string
  targetType: 'driver' | 'dispatcher' | 'customer'
  targetName?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function CallButton({
  userId,
  userType,
  userName,
  companyId,
  targetId,
  targetType,
  targetName,
  variant = 'outline',
  size = 'default'
}: CallButtonProps) {
  const [showCall, setShowCall] = useState(false)

  if (showCall) {
    return (
      <>
        <Button variant={variant} size={size} disabled className="gap-2">
          <Video className="w-4 h-4" />
          Anruf läuft...
        </Button>
        <VideoCall
          userId={userId}
          userType={userType}
          userName={userName}
          companyId={companyId}
          targetId={targetId}
          targetType={targetType}
          autoStart
        />
      </>
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => setShowCall(true)}
      className="gap-2"
    >
      <Video className="w-4 h-4" />
      {targetName ? `${targetName} anrufen` : 'Videoanruf'}
    </Button>
  )
}
