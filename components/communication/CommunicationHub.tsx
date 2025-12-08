"use client"

/**
 * MYDISPATCH - Unified Communication Hub
 *
 * Zentraler Kommunikations-Hub für alle Chat-Typen:
 * - Fahrer ↔ Zentrale (während Dienstzeit)
 * - Fahrer ↔ Kunde (1h vor/nach Fahrt)
 * - Zentrale ↔ Kunde (jederzeit)
 *
 * Features:
 * - Automatische Berechtigungsprüfung
 * - DSGVO-Consent-Dialog
 * - Realtime-Updates via Supabase
 * - Datei- und Sprachnachrichten
 */

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { ChatWidget } from "./ChatWidget"
import { ChatConsentDialog } from "./ChatConsentDialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  MessageSquare,
  Clock,
  AlertCircle,
  User,
  Car,
  Building2,
  RefreshCw
} from "lucide-react"
import {
  ConversationType,
  ParticipantType,
  ConversationWithDetails,
  ChatStatus
} from "@/lib/communication/types"
import { getChatStatus } from "@/lib/communication/chat-permissions"
import { format } from "date-fns"
import { de } from "date-fns/locale"
import { cn } from "@/lib/utils"

interface CommunicationHubProps {
  companyId: string
  userId: string
  userType: ParticipantType
  userName?: string
  // Für Fahrer
  driverId?: string  // eslint-disable-line @typescript-eslint/no-unused-vars
  // Für Buchung-bezogene Chats
  bookingId?: string
  bookingPickupTime?: string
  bookingStatus?: string
  // Partner Info
  partnerId?: string
  partnerType?: ParticipantType
  partnerName?: string
  // UI
  variant?: 'full' | 'compact' | 'widget'
  className?: string
}

export function CommunicationHub({
  companyId,
  userId,
  userType,
  userName,
  driverId: _driverId,
  bookingId,
  bookingPickupTime,
  bookingStatus,
  partnerId,
  partnerType,
  partnerName,
  variant = 'full',
  className
}: CommunicationHubProps) {
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [chatStatus, setChatStatus] = useState<ChatStatus | null>(null)
  const [showConsentDialog, setShowConsentDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  // Konversationstyp ermitteln
  const getConversationType = useCallback((): ConversationType => {
    if (userType === 'dispatcher' && partnerType === 'driver') return 'driver_dispatcher'
    if (userType === 'driver' && partnerType === 'dispatcher') return 'driver_dispatcher'
    if (userType === 'driver' && partnerType === 'customer') return 'driver_customer'
    if (userType === 'customer' && partnerType === 'driver') return 'driver_customer'
    if (userType === 'dispatcher' && partnerType === 'customer') return 'dispatcher_customer'
    if (userType === 'customer' && partnerType === 'dispatcher') return 'dispatcher_customer'
    return 'dispatcher_customer' // Default
  }, [userType, partnerType])

  // Chat-Status prüfen
  useEffect(() => {
    const checkStatus = async () => {
      const conversationType = getConversationType()
      const pickupTime = bookingPickupTime ? new Date(bookingPickupTime) : undefined

      const status = await getChatStatus(
        conversationType,
        userId,
        userType,
        bookingId,
        pickupTime
      )

      setChatStatus(status)

      // DSGVO-Dialog anzeigen wenn nötig
      if (status.requiresConsent && !status.consentGiven && bookingId) {
        setShowConsentDialog(true)
      }
    }

    checkStatus()
  }, [userId, userType, bookingId, bookingPickupTime, getConversationType])

  // Konversationen laden
  const loadConversations = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('conversations')
        .select(`
          *,
          messages:chat_messages(
            id,
            message,
            message_type,
            sender_type,
            is_read,
            created_at
          )
        `)
        .eq('company_id', companyId)
        .eq('is_active', true)

      // Filter nach User-Typ
      if (userType !== 'dispatcher') {
        query = query.or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
      }

      const { data, error } = await query.order('updated_at', { ascending: false })

      if (error) throw error

      // Konversationen mit Details anreichern
      const enriched: ConversationWithDetails[] = (data || []).map((conv: any) => {
        const messages = conv.messages || []
        const lastMessage = messages.length > 0
          ? messages.reduce((a: { created_at: string | number | Date }, b: { created_at: string | number | Date }) =>
              new Date(a.created_at) > new Date(b.created_at) ? a : b)
          : undefined
        const unreadCount = messages.filter(
          (m: { is_read: boolean; sender_id: string }) => !m.is_read && m.sender_id !== userId
        ).length

        return {
          ...conv,
          messages: undefined,
          last_message: lastMessage,
          unread_count: unreadCount
        }
      })

      setConversations(enriched)
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }, [companyId, userId, userType, supabase])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel('conversations-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages',
          filter: `company_id=eq.${companyId}`
        },
        () => {
          loadConversations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [companyId, supabase, loadConversations])

  // Neue Konversation erstellen
  const createOrGetConversation = async () => {
    if (!partnerId || !partnerType) return null

    try {
      const { data: convId, error } = await supabase.rpc('get_or_create_conversation', {
        p_company_id: companyId,
        p_participant_1_type: userType,
        p_participant_1_id: userId,
        p_participant_2_type: partnerType,
        p_participant_2_id: partnerId,
        p_booking_id: bookingId || null
      })

      if (error) throw error
      setSelectedConversation(convId)
      return convId
    } catch (error) {
      console.error('Error creating conversation:', error)
      return null
    }
  }

  // Icon für Teilnehmertyp
  const getParticipantIcon = (type: ParticipantType) => {
    switch (type) {
      case 'driver': return <Car className="w-4 h-4" />
      case 'dispatcher': return <Building2 className="w-4 h-4" />
      case 'customer': return <User className="w-4 h-4" />
    }
  }

  // DSGVO Consent Dialog
  if (showConsentDialog && bookingId) {
    return (
      <ChatConsentDialog
        bookingId={bookingId}
        userId={userId}
        userType={userType}
        partnerName={partnerName || 'Partner'}
        onAccept={() => {
          setShowConsentDialog(false)
          setChatStatus(prev => prev ? { ...prev, canChat: true, consentGiven: true } : null)
        }}
        onDecline={() => {
          setShowConsentDialog(false)
        }}
      />
    )
  }

  // Chat nicht erlaubt
  if (chatStatus && !chatStatus.canChat) {
    return (
      <Card className={cn("border-border", className)}>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Chat nicht verfügbar</h3>
          <p className="text-muted-foreground text-sm max-w-sm">
            {chatStatus.reason}
          </p>
          {chatStatus.timeRemaining && chatStatus.timeRemaining > 0 && (
            <Badge variant="secondary" className="mt-4">
              <Clock className="w-3 h-3 mr-1" />
              Noch {chatStatus.timeRemaining} Minuten
            </Badge>
          )}
        </CardContent>
      </Card>
    )
  }

  // Kompakte Widget-Variante
  if (variant === 'widget' && selectedConversation) {
    return (
      <ChatWidget
        conversationId={selectedConversation}
        companyId={companyId}
        participant1Type={userType}
        participant1Id={userId}
        participant2Type={partnerType!}
        participant2Id={partnerId!}
        bookingId={bookingId}
        currentUserId={userId}
        currentUserType={userType}
        currentUserName={userName}
        driverShiftActive={userType === 'driver'}
        bookingPickupTime={bookingPickupTime}
        bookingStatus={bookingStatus}
      />
    )
  }

  // Vollständige Hub-Ansicht
  return (
    <Card className={cn("border-border", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Kommunikation
          </CardTitle>
          <div className="flex items-center gap-2">
            {chatStatus?.timeRemaining && (
              <Badge variant="outline" className="text-xs">
                <Clock className="w-3 h-3 mr-1" />
                {chatStatus.timeRemaining} Min.
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={loadConversations}
              disabled={loading}
            >
              <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="flex h-[500px]">
          {/* Konversationsliste */}
          <div className="w-72 border-r border-border">
            <ScrollArea className="h-full">
              <div className="p-2 space-y-1">
                {/* Neuen Chat starten */}
                {partnerId && partnerType && !selectedConversation && (
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 mb-2"
                    onClick={createOrGetConversation}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Chat mit {partnerName} starten
                  </Button>
                )}

                {conversations.length === 0 && !loading && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    Keine Unterhaltungen
                  </div>
                )}

                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={cn(
                      "w-full p-3 rounded-lg text-left transition-colors",
                      selectedConversation === conv.id
                        ? "bg-primary/10"
                        : "hover:bg-muted"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                        {getParticipantIcon(
                          conv.participant_1_id === userId
                            ? conv.participant_2_type
                            : conv.participant_1_type
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm truncate">
                            {conv.participant_1_id === userId
                              ? conv.participant_2_name || 'Teilnehmer'
                              : conv.participant_1_name || 'Teilnehmer'}
                          </span>
                          {conv.unread_count > 0 && (
                            <Badge variant="default" className="ml-2 h-5 min-w-5 px-1.5">
                              {conv.unread_count}
                            </Badge>
                          )}
                        </div>
                        {conv.last_message && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {conv.last_message.message}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {conv.updated_at && format(new Date(conv.updated_at), 'dd.MM. HH:mm', { locale: de })}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Chat-Bereich */}
          <div className="flex-1">
            {selectedConversation ? (
              <ChatWidget
                conversationId={selectedConversation}
                companyId={companyId}
                participant1Type={userType}
                participant1Id={userId}
                participant2Type={partnerType || 'dispatcher'}
                participant2Id={partnerId || ''}
                bookingId={bookingId}
                currentUserId={userId}
                currentUserType={userType}
                currentUserName={userName}
                driverShiftActive={userType === 'driver'}
                bookingPickupTime={bookingPickupTime}
                bookingStatus={bookingStatus}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-sm">Wählen Sie eine Unterhaltung</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
