/**
 * MYDISPATCH REALTIME HOOKS
 *
 * React Hooks für automatische Echtzeit-Aktualisierungen
 * Keine Aktualisierungs-Buttons nötig!
 *
 * Verwendet Supabase Realtime für:
 * - Buchungen
 * - Chat-Nachrichten
 * - Fahrzeug-Positionen
 * - Fahrer-Status
 */

'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'

// ============================================================================
// TYPES
// ============================================================================

export interface RealtimeOptions {
  /** Tabelle für Subscription */
  table: string
  /** Schema (default: public) */
  schema?: string
  /** Filter (z.B. company_id=eq.xxx) */
  filter?: string
  /** Event-Typen */
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*'
  /** Automatisch verbinden */
  autoConnect?: boolean
}

export interface ConnectionStatus {
  isConnected: boolean
  isReconnecting: boolean
  lastError: Error | null
  reconnectAttempts: number
}

type ChangePayload<T extends Record<string, unknown>> = RealtimePostgresChangesPayload<T>

// ============================================================================
// GENERIC REALTIME HOOK
// ============================================================================

/**
 * Generischer Hook für Realtime-Daten
 *
 * @example
 * const { data, status } = useRealtimeData<Booking>({
 *   table: 'bookings',
 *   filter: `company_id=eq.${companyId}`,
 *   event: '*'
 * });
 */
export function useRealtimeData<T extends { id: string }>(
  options: RealtimeOptions,
  initialData: T[] = []
): {
  data: T[]
  status: ConnectionStatus
  refresh: () => Promise<void>
} {
  const { table, schema = 'public', filter, event = '*', autoConnect = true } = options

  const [data, setData] = useState<T[]>(initialData)
  const [status, setStatus] = useState<ConnectionStatus>({
    isConnected: false,
    isReconnecting: false,
    lastError: null,
    reconnectAttempts: 0,
  })

  const channelRef = useRef<RealtimeChannel | null>(null)
  const supabase = createClient()

  // Initial fetch
  const refresh = useCallback(async () => {
    try {
      let query = supabase.from(table).select('*')

      // Parse filter if provided
      if (filter) {
        const [column, _op, value] = filter.split(/=|\./).filter(Boolean)
        if (column && value) {
          query = query.eq(column, value)
        }
      }

      const { data: fetchedData, error } = await query.order('created_at', { ascending: false })

      if (error) throw error
      if (fetchedData) {
        setData(fetchedData as T[])
      }
    } catch (error) {
      console.error(`[Realtime] Fetch error for ${table}:`, error)
      setStatus((prev) => ({
        ...prev,
        lastError: error as Error,
      }))
    }
  }, [supabase, table, filter])

  // Handle changes
  const handleChange = useCallback(
    (payload: ChangePayload<T>) => {
      console.log(`[Realtime] ${table} ${payload.eventType}:`, payload)

      switch (payload.eventType) {
        case 'INSERT':
          setData((prev) => [payload.new as T, ...prev])
          break

        case 'UPDATE':
          setData((prev) =>
            prev.map((item) => (item.id === (payload.new as T).id ? (payload.new as T) : item))
          )
          break

        case 'DELETE':
          setData((prev) => prev.filter((item) => item.id !== (payload.old as T).id))
          break
      }
    },
    [table]
  )

  // Setup subscription
  useEffect(() => {
    if (!autoConnect) return

    const channelName = `realtime:${table}:${filter || 'all'}`

    // Cleanup existing channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current)
    }

    // Create new channel
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event,
          schema,
          table,
          filter,
        },
        handleChange
      )
      .subscribe((status: string) => {
        console.log(`[Realtime] Channel ${channelName} status:`, status)

        if (status === 'SUBSCRIBED') {
          setStatus((prev) => ({
            ...prev,
            isConnected: true,
            isReconnecting: false,
            reconnectAttempts: 0,
          }))
          // Initial fetch on connection
          refresh()
        } else if (status === 'CHANNEL_ERROR') {
          setStatus((prev) => ({
            ...prev,
            isConnected: false,
            isReconnecting: true,
            reconnectAttempts: prev.reconnectAttempts + 1,
          }))
        } else if (status === 'CLOSED') {
          setStatus((prev) => ({
            ...prev,
            isConnected: false,
            isReconnecting: false,
          }))
        }
      })

    channelRef.current = channel

    // Cleanup
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [supabase, table, schema, filter, event, autoConnect, handleChange, refresh])

  return { data, status, refresh }
}

// ============================================================================
// SPECIALIZED HOOKS
// ============================================================================

/**
 * Hook für Echtzeit-Buchungen
 */
export function useRealtimeBookings(companyId: string) {
  return useRealtimeData<{
    id: string
    customer_id: string
    driver_id: string | null
    vehicle_id: string | null
    pickup_address: string
    dropoff_address: string
    pickup_time: string
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
    created_at: string
  }>({
    table: 'bookings',
    filter: `company_id=eq.${companyId}`,
    event: '*',
  })
}

/**
 * Hook für Echtzeit-Nachrichten
 */
export function useRealtimeMessages(conversationId: string) {
  return useRealtimeData<{
    id: string
    conversation_id: string
    sender_id: string
    sender_type: 'driver' | 'dispatcher' | 'customer'
    content: string
    message_type: 'text' | 'image' | 'file' | 'location'
    created_at: string
  }>({
    table: 'messages',
    filter: `conversation_id=eq.${conversationId}`,
    event: '*',
  })
}

/**
 * Hook für Echtzeit-Fahrzeuge
 */
export function useRealtimeVehicles(companyId: string) {
  return useRealtimeData<{
    id: string
    company_id: string
    license_plate: string
    make: string
    model: string
    status: 'available' | 'in_use' | 'maintenance' | 'offline'
    current_driver_id: string | null
    created_at: string
  }>({
    table: 'vehicles',
    filter: `company_id=eq.${companyId}`,
    event: '*',
  })
}

/**
 * Hook für Echtzeit-Fahrer
 */
export function useRealtimeDrivers(companyId: string) {
  return useRealtimeData<{
    id: string
    company_id: string
    user_id: string
    first_name: string
    last_name: string
    phone: string
    status: 'available' | 'busy' | 'offline'
    current_vehicle_id: string | null
    created_at: string
  }>({
    table: 'drivers',
    filter: `company_id=eq.${companyId}`,
    event: '*',
  })
}

// ============================================================================
// CONNECTION STATUS HOOK
// ============================================================================

/**
 * Hook um den globalen Verbindungsstatus zu überwachen
 */
export function useConnectionStatus(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({
    isConnected: true,
    isReconnecting: false,
    lastError: null,
    reconnectAttempts: 0,
  })

  useEffect(() => {
    const handleOnline = () => {
      setStatus((prev) => ({
        ...prev,
        isConnected: true,
        isReconnecting: false,
      }))
    }

    const handleOffline = () => {
      setStatus((prev) => ({
        ...prev,
        isConnected: false,
        isReconnecting: true,
      }))
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Check initial status on mount (not in effect body)
    const initialOnlineStatus = navigator.onLine
    if (initialOnlineStatus !== status.isConnected) {
      setStatus((prev) => ({
        ...prev,
        isConnected: initialOnlineStatus,
      }))
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return status
}

// ============================================================================
// POLLING FALLBACK HOOK
// ============================================================================

/**
 * Fallback-Hook für Polling wenn Realtime nicht verfügbar
 */
export function usePollingData<T>(
  fetcher: () => Promise<T>,
  intervalMs: number = 5000,
  enabled: boolean = true
): {
  data: T | null
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
} {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await fetcher()
      setData(result)
      setError(null)
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    if (!enabled) return

    // Initial fetch
    refresh()

    // Setup polling
    const interval = setInterval(refresh, intervalMs)

    return () => clearInterval(interval)
  }, [enabled, intervalMs, refresh])

  return { data, isLoading, error, refresh }
}

// ============================================================================
// PRESENCE HOOK (Wer ist online?)
// ============================================================================

export interface PresenceUser {
  id: string
  name: string
  status: 'online' | 'away' | 'busy'
  lastSeen: Date
}

/**
 * Hook für Präsenz-Tracking (wer ist online?)
 */
export function usePresence(
  channelName: string,
  currentUser: { id: string; name: string }
): {
  users: PresenceUser[]
  updateStatus: (status: 'online' | 'away' | 'busy') => void
} {
  const [users, setUsers] = useState<PresenceUser[]>([])
  const supabase = createClient()
  const channelRef = useRef<RealtimeChannel | null>(null)

  const updateStatus = useCallback(
    (status: 'online' | 'away' | 'busy') => {
      if (channelRef.current) {
        channelRef.current.track({
          id: currentUser.id,
          name: currentUser.name,
          status,
          lastSeen: new Date().toISOString(),
        })
      }
    },
    [currentUser]
  )

  useEffect(() => {
    const channel = supabase.channel(`presence:${channelName}`, {
      config: {
        presence: {
          key: currentUser.id,
        },
      },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const presenceUsers: PresenceUser[] = []

        Object.values(state).forEach((presences) => {
          ;(
            presences as Array<{ id: string; name: string; status?: string; lastSeen?: string }>
          ).forEach((presence) => {
            presenceUsers.push({
              id: presence.id as string,
              name: presence.name as string,
              status: (presence.status as 'online' | 'away' | 'busy') || 'online',
              lastSeen: new Date(presence.lastSeen || Date.now()),
            })
          })
        })

        setUsers(presenceUsers)
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            id: currentUser.id,
            name: currentUser.name,
            status: 'online',
            lastSeen: new Date().toISOString(),
          })
        }
      })

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [supabase, channelName, currentUser])

  return { users, updateStatus }
}
