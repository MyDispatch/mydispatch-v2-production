'use client'

/**
 * MYDISPATCH REALTIME SYSTEM
 *
 * Automatische Aktualisierung ohne Refresh-Button
 * - Supabase Realtime für Datenänderungen
 * - Auto-Reconnect bei Verbindungsabbruch
 * - Optimistic Updates
 * - Debounced Updates für Performance
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'

// =============================================================================
// TYPEN
// =============================================================================

type TableName =
  | 'bookings'
  | 'drivers'
  | 'vehicles'
  | 'customers'
  | 'invoices'
  | 'driver_shifts'
  | 'chat_messages'
  | 'notifications'

type ChangeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

interface RealtimeSubscription<T extends Record<string, unknown>> {
  table: TableName
  event?: ChangeEvent
  filter?: string
  onInsert?: (record: T) => void
  onUpdate?: (record: T, oldRecord: T) => void
  onDelete?: (record: T) => void
  onChange?: (payload: RealtimePostgresChangesPayload<T>) => void
}

interface UseRealtimeOptions {
  debounceMs?: number
  enabled?: boolean
}

// =============================================================================
// REALTIME HOOK
// =============================================================================

export function useRealtime<T extends Record<string, unknown>>(
  subscriptions: RealtimeSubscription<T>[],
  options: UseRealtimeOptions = {}
) {
  const { debounceMs = 100, enabled = true } = options
  const supabase = createClient()
  const channelsRef = useRef<RealtimeChannel[]>([])
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    if (!enabled) return

    // Channels erstellen
    subscriptions.forEach((sub, index) => {
      const channel = supabase.channel(`realtime-${sub.table}-${index}`)

      channel.on(
        'postgres_changes',
        {
          event: sub.event || '*',
          schema: 'public',
          table: sub.table,
          filter: sub.filter,
        },
        (payload: RealtimePostgresChangesPayload<T>) => {
          // Debounce
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
          }

          debounceTimerRef.current = setTimeout(() => {
            // Event-spezifische Callbacks
            if (payload.eventType === 'INSERT' && sub.onInsert) {
              sub.onInsert(payload.new as T)
            } else if (payload.eventType === 'UPDATE' && sub.onUpdate) {
              sub.onUpdate(payload.new as T, payload.old as T)
            } else if (payload.eventType === 'DELETE' && sub.onDelete) {
              sub.onDelete(payload.old as T)
            }

            // Generischer Callback
            if (sub.onChange) {
              sub.onChange(payload)
            }

            setLastUpdate(new Date())
          }, debounceMs)
        }
      )

      channel.subscribe((status: string) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

      channelsRef.current.push(channel)
    })

    // Cleanup
    return () => {
      channelsRef.current.forEach((channel) => {
        supabase.removeChannel(channel)
      })
      channelsRef.current = []

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [supabase, subscriptions, debounceMs, enabled])

  return { isConnected, lastUpdate }
}

// =============================================================================
// REALTIME DATA HOOK
// =============================================================================

interface UseRealtimeDataOptions {
  table: TableName
  filter?: Record<string, unknown>
  orderBy?: { column: string; ascending?: boolean }
  limit?: number
  enabled?: boolean
}

export function useRealtimeData<T extends { id: string }>(options: UseRealtimeDataOptions) {
  const { table, filter, orderBy, limit, enabled = true } = options
  const [data, setData] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const supabase = createClient()

  // Initial Load
  const loadData = useCallback(async () => {
    try {
      let query = supabase.from(table).select('*')

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          query = query.eq(key, value)
        })
      }

      if (orderBy) {
        query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true })
      }

      if (limit) {
        query = query.limit(limit)
      }

      const { data: result, error: queryError } = await query

      if (queryError) throw queryError
      setData(result as T[])
      setError(null)
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }, [supabase, table, filter, orderBy, limit])

  useEffect(() => {
    if (enabled) {
      loadData()
    }
  }, [loadData, enabled])

  // Realtime Updates
  const { isConnected } = useRealtime<T>(
    [
      {
        table,
        filter: filter
          ? Object.entries(filter)
              .map(([k, v]) => `${k}=eq.${v}`)
              .join(',')
          : undefined,
        onInsert: (record) => {
          setData((prev) => {
            // Am Anfang einfügen und Limit beachten
            const updated = [record, ...prev]
            return limit ? updated.slice(0, limit) : updated
          })
        },
        onUpdate: (record) => {
          setData((prev) => prev.map((item) => (item.id === record.id ? record : item)))
        },
        onDelete: (record) => {
          setData((prev) => prev.filter((item) => item.id !== record.id))
        },
      },
    ],
    { enabled }
  )

  return {
    data,
    isLoading,
    error,
    isConnected,
    refetch: loadData,
  }
}

// =============================================================================
// REALTIME COUNT HOOK
// =============================================================================

export function useRealtimeCount(table: TableName, filter?: Record<string, unknown>) {
  const [count, setCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  const loadCount = useCallback(async () => {
    let query = supabase.from(table).select('*', { count: 'exact', head: true })

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        query = query.eq(key, value)
      })
    }

    const { count: result } = await query
    setCount(result ?? 0)
    setIsLoading(false)
  }, [supabase, table, filter])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCount()
    })

    return () => window.clearTimeout(timer)
  }, [loadCount])

  useRealtime([
    {
      table,
      filter: filter
        ? Object.entries(filter)
            .map(([k, v]) => `${k}=eq.${v}`)
            .join(',')
        : undefined,
      onChange: () => loadCount(),
    },
  ])

  return { count, isLoading, refetch: loadCount }
}

// =============================================================================
// PRESENCE HOOK (Online-Status)
// =============================================================================

interface PresenceUser {
  id: string
  name: string
  online_at: string
}

export function usePresence(channelName: string, userId: string, userName: string) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([])
  const supabase = createClient()
  const channelRef = useRef<RealtimeChannel | null>(null)

  useEffect(() => {
    const channel = supabase.channel(channelName)

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState()
      const users: PresenceUser[] = []

      Object.values(state).forEach((presences) => {
        ;(presences as PresenceUser[]).forEach((presence) => {
          users.push(presence)
        })
      })

      setOnlineUsers(users)
    })

    channel.subscribe(async (status: string) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          id: userId,
          name: userName,
          online_at: new Date().toISOString(),
        })
      }
    })

    channelRef.current = channel

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, channelName, userId, userName])

  return { onlineUsers }
}

// =============================================================================
// AUTO-REFETCH HOOK
// =============================================================================

export function useAutoRefetch<T>(
  fetchFn: () => Promise<T>,
  intervalMs: number = 30000,
  enabled: boolean = true
) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastFetch, setLastFetch] = useState<Date | null>(null)

  const refetch = useCallback(async () => {
    try {
      const result = await fetchFn()
      setData(result)
      setLastFetch(new Date())
      setError(null)
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    if (!enabled) return

    refetch()

    const interval = setInterval(refetch, intervalMs)
    return () => clearInterval(interval)
  }, [refetch, intervalMs, enabled])

  // Auch bei Window-Focus aktualisieren
  useEffect(() => {
    if (!enabled) return

    const handleFocus = () => {
      // Nur wenn letzter Fetch älter als 10 Sekunden
      if (lastFetch && Date.now() - lastFetch.getTime() > 10000) {
        refetch()
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [refetch, lastFetch, enabled])

  return { data, isLoading, error, lastFetch, refetch }
}

// =============================================================================
// OPTIMISTIC UPDATE HELPER
// =============================================================================

export function useOptimisticUpdate<T extends { id: string }>(initialData: T[]) {
  const [data, setData] = useState(initialData)
  const [pendingUpdates, setPendingUpdates] = useState<Map<string, T>>(new Map())

  const optimisticUpdate = useCallback(
    (id: string, updates: Partial<T>) => {
      setData((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)))
      setPendingUpdates((prev) =>
        new Map(prev).set(id, { ...data.find((d) => d.id === id)!, ...updates } as T)
      )
    },
    [data]
  )

  const optimisticInsert = useCallback((item: T) => {
    setData((prev) => [item, ...prev])
    setPendingUpdates((prev) => new Map(prev).set(item.id, item))
  }, [])

  const optimisticDelete = useCallback(
    (id: string) => {
      const item = data.find((d) => d.id === id)
      if (item) {
        setData((prev) => prev.filter((d) => d.id !== id))
        setPendingUpdates((prev) => new Map(prev).set(id, item))
      }
    },
    [data]
  )

  const confirmUpdate = useCallback((id: string) => {
    setPendingUpdates((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  const revertUpdate = useCallback(
    (id: string) => {
      const original = pendingUpdates.get(id)
      if (original) {
        setData((prev) => prev.map((item) => (item.id === id ? original : item)))
        setPendingUpdates((prev) => {
          const next = new Map(prev)
          next.delete(id)
          return next
        })
      }
    },
    [pendingUpdates]
  )

  return {
    data,
    setData,
    pendingUpdates,
    optimisticUpdate,
    optimisticInsert,
    optimisticDelete,
    confirmUpdate,
    revertUpdate,
  }
}
