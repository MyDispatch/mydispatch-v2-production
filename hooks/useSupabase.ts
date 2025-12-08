'use client'

import { useCallback } from 'react'
import { supabase } from '@/lib/utils/api-client'
import type { Database } from '@/types/database.types'

export function useSupabase() {
  const select = useCallback(
    async <K extends keyof Database['public']['Tables']>(
      table: K,
      options?: { limit?: number; filter?: Record<string, unknown> }
    ) => {
      let query = supabase.from(table).select('*')
      if (options?.limit) query = query.limit(options.limit)
      return query
    },
    []
  )

  const insert = useCallback(
    async <K extends keyof Database['public']['Tables']>(
      table: K,
      data: any
    ) => {
      return supabase.from(table).insert([data])
    },
    []
  )

  const update = useCallback(
    async <K extends keyof Database['public']['Tables']>(
      table: K,
      data: any,
      id: string
    ) => {
      return supabase.from(table).update(data).eq('id' as any, id)
    },
    []
  )

  const delete_ = useCallback(
    async <K extends keyof Database['public']['Tables']>(
      table: K,
      id: string
    ) => {
      return supabase.from(table).delete().eq('id' as any, id)
    },
    []
  )

  return { select, insert, update, delete: delete_ }
}
