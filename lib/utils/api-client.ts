import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

export async function invokeEdgeFunction<T = unknown>(
  functionName: string,
  payload?: Record<string, unknown>
): Promise<T> {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body: payload,
  })

  if (error) throw error
  return data as T
}

export async function callEdgeFunction<T = unknown>(
  functionName: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
    body?: Record<string, unknown>
    headers?: Record<string, string>
  }
): Promise<T> {
  const method = options?.method || 'POST'
  const headers = {
    'Content-Type': 'application/json',
    ...options?.headers,
  }

  const functionUrl = supabaseUrl + '/functions/v1/' + functionName

  const response = await fetch(functionUrl, {
    method,
    headers,
    body: options?.body ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Function ' + functionName + ' failed')
  }

  return response.json() as Promise<T>
}
