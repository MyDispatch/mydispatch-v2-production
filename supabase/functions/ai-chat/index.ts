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
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // Portal-spezifische Systemanweisungen
    // const systemPrompts: Record<string, string> = {
    //   customer: 'Du bist ein freundlicher Kundenservice-Bot fuer MyDispatch. Helfe Kunden mit Fragen zu Bestellungen und Services.',
    //   driver: 'Du bist ein unterstuetzender Bot fuer Fahrer. Hilf mit Fragen zu Einsaetzen, Routen und Verdiensten.',
    //   admin: 'Du bist ein technischer Support-Bot fuer Administratoren. Hilf mit System, Konfiguration und Benutzerverwaltung.',
    //   partner: 'Du bist ein Partner-Support-Bot. Hilf mit Integration, API und Geschaeftsfragen.',
    // }

    // Hier wuerde die AI-Integration stattfinden
    const portalName = portal.charAt(0).toUpperCase() + portal.slice(1)
    const response =
      'Antwort vom ' + portalName + ' Bot: Danke fuer Ihre Nachricht. Wir bearbeiten Ihre Anfrage.'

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

    return new Response(JSON.stringify({ response, portal } as ChatResponse), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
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
