import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Auth Callback Route
 * Diese Route verarbeitet E-Mail-Verifizierungs-Links und Magic Links
 * und tauscht den Code gegen eine gültige Session aus.
 *
 * Unterstuetzte Typen:
 * - signup: E-Mail-Bestaetigung nach Registrierung
 * - recovery: Passwort-Zuruecksetzen
 * - email_change: E-Mail-Adresse aendern
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'
  const type = searchParams.get('type') // signup, recovery, email_change, etc.

  console.log('[v0] Auth callback:', { type, hasCode: !!code, next })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('[v0] Auth callback: Missing Supabase env vars')
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent('Supabase-Konfiguration fehlt')}`
    )
  }

  if (code) {
    // Exchange code for session (using void to suppress unused var warning)
    void createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(_cookiesToSet) {
          // Diese Methode wird von createServerClient benötigt
        },
      },
    })

    // Response erstellen um Cookies zu setzen
    const response = NextResponse.redirect(`${origin}${next}`)

    const supabaseWithCookies = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    })

    // Code gegen Session austauschen
    const { data: sessionData, error } = await supabaseWithCookies.auth.exchangeCodeForSession(code)

    if (!error && sessionData?.user) {
      const user = sessionData.user
      const userMetadata = user.user_metadata || {}

      // Erfolg - je nach Typ unterschiedliche Weiterleitung
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/auth/reset-password`)
      }

      // Customer Registration: Create customer_account after email verification
      if (type === 'customer_signup' && userMetadata.registration_type === 'customer') {
        try {
          // Create customer account now that email is verified
          const { error: customerError } = await supabaseWithCookies
            .from('customer_accounts')
            .insert({
              user_id: user.id,
              salutation: userMetadata.salutation,
              title: userMetadata.title || null,
              first_name: userMetadata.first_name,
              last_name: userMetadata.last_name,
              email: user.email,
              phone: userMetadata.phone || null,
              street: userMetadata.street || null,
              house_number: userMetadata.house_number || null,
              postal_code: userMetadata.postal_code || null,
              city: userMetadata.city || null,
              preferred_payment_method: userMetadata.preferred_payment_method || 'cash',
              notification_preferences: {
                email: true,
                sms: false,
                push: true,
                marketing: userMetadata.accept_marketing || false,
              },
            })

          if (customerError) {
            console.error(
              '[Auth Callback] Failed to create customer account:',
              customerError.message
            )
            // Continue anyway - user can access portal but may need to complete profile
          }
        } catch (err) {
          console.error('[Auth Callback] Customer account creation error:', err)
        }

        return NextResponse.redirect(`${origin}/kunden-portal?verified=true`)
      }

      if (type === 'signup') {
        return NextResponse.redirect(`${origin}/auth/sign-up-success?verified=true`)
      }
      // Standard: Redirect zum Dashboard oder next-Parameter
      return response
    }

    // Fehler beim Code-Austausch
    console.error('[v0] Auth callback error:', error?.message)
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent(error?.message || 'Unknown error')}`
    )
  }

  // Kein Code vorhanden - pruefe ob Token vorhanden (fuer OTP)
  const token_hash = searchParams.get('token_hash')
  if (token_hash) {
    // OTP-Verifizierung
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll() {},
      },
    })

    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type === 'recovery' ? 'recovery' : 'email',
    })

    if (!error) {
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/auth/reset-password`)
      }
      return NextResponse.redirect(`${origin}${next}`)
    }

    console.error('[v0] OTP verification error:', error.message)
    return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error.message)}`)
  }

  // Kein Code und kein Token vorhanden
  return NextResponse.redirect(`${origin}/auth/error?error=missing_code`)
}
