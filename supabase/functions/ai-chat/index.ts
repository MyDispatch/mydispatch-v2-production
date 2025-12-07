import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ChatRequest {
  message: string
  portal: 'customer' | 'driver' | 'admin' | 'partner'
  userId?: string
}

interface ChatResponse {
  response: string
  portal: string
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, portal, userId } = (await req.json()) as ChatRequest

    if (!message) {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      )
    }

    // Portal-spezifische Systemanweisungen
    const systemPrompts = {
      customer: 'Du bist ein freundlicher Kundenservice-Bot für MyDispatch. Helfe Kunden mit Fragen zu Bestellungen und Services.',
      driver: 'Du bist ein unterstützender Bot für Fahrer. Hilf mit Fragen zu Einsätzen, Routen und Verdiensten.',
      admin: 'Du bist ein technischer Support-Bot für Administratoren. Hilf mit System, Konfiguration und Benutzerverwaltung.',
      partner: 'Du bist ein Partner-Support-Bot. Hilf mit Integration, API und Geschäftsfragen.',
    }

    // Hier würde die AI-Integration stattfinden
    // Beispiel mit OpenAI oder anderen LLMs
    const response = \Antwort vom \ Bot: \\

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (supabaseUrl && supabaseKey) {
      const client = createClient(supabaseUrl, supabaseKey)

      // Log chat to database
      await client.from('chat_messages').insert({
        user_id: userId,
        portal,
        message,
        response,
        created_at: new Date().toISOString(),
      })
    }

    return new Response(
      JSON.stringify({ response } as ChatResponse),
      {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    )
  }
})
