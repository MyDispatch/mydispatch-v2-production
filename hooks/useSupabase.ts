'use client'

import { useCallback } from 'react'
import { supabase } from '@/lib/utils/api-client'

/**
 * useSupabase Hook - Generische Supabase-Operationen
 * Hinweis: Für typisierte Operationen sollte @/lib/supabase/client verwendet werden
 */
export function useSupabase() {
  const select = useCallback(
    async (table: string, options?: { limit?: number; filter?: Record<string, unknown> }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let query = (supabase as any).from(table).select('*')
      if (options?.limit) query = query.limit(options.limit)
      return query
    },
    []
  )

  const insert = useCallback(async (table: string, data: Record<string, unknown>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (supabase as any).from(table).insert([data])
  }, [])

  const update = useCallback(async (table: string, data: Record<string, unknown>, id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (supabase as any).from(table).update(data).eq('id', id)
  }, [])

  const delete_ = useCallback(async (table: string, id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (supabase as any).from(table).delete().eq('id', id)
  }, [])

  return { select, insert, update, delete: delete_ }
}
