export const dynamic = 'force-dynamic'

/**
 * QUOTES API - Angebot per E-Mail versenden
 * ==========================================
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendQuoteEmail } from '@/lib/email/email-service'
import { SignJWT } from 'jose'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Signiere Token für Accept/Reject Links (7 Tage gültig)
async function createQuoteToken(quoteId: string, action: 'accept' | 'reject'): Promise<string> {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'mydispatch-quote-secret-key')

  const token = await new SignJWT({ quoteId, action })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)

  return token
}

export async function POST(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Nicht authentifiziert' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Kein Unternehmen zugeordnet' }, { status: 403 })
    }

    // Lade Angebot mit Kunden- und Firmendaten
    const { data: quote, error: quoteError } = await supabase
      .from('quotes')
      .select(
        `
        *,
        customer:customers(id, first_name, last_name, email, salutation),
        company:companies(id, name, email)
      `
      )
      .eq('id', id)
      .eq('company_id', profile.company_id)
      .single()

    if (quoteError || !quote) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 })
    }

    if (!quote.customer?.email) {
      return NextResponse.json({ error: 'Kunde hat keine E-Mail-Adresse' }, { status: 400 })
    }

    // Erstelle signierte Accept/Reject URLs
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.my-dispatch.de'
    const acceptToken = await createQuoteToken(id, 'accept')
    const rejectToken = await createQuoteToken(id, 'reject')

    const acceptUrl = `${baseUrl}/api/quotes/${id}/accept?token=${acceptToken}`
    const rejectUrl = `${baseUrl}/api/quotes/${id}/reject?token=${rejectToken}`

    // Versende E-Mail
    const result = await sendQuoteEmail({
      to: quote.customer.email,
      customerName: `${quote.customer.salutation || ''} ${quote.customer.first_name} ${
        quote.customer.last_name
      }`.trim(),
      quoteNumber: quote.quote_number,
      totalAmount: quote.total_amount,
      validUntil: new Date(quote.valid_until).toLocaleDateString('de-DE'),
      description: quote.description,
      acceptUrl,
      rejectUrl,
      companyName: quote.company?.name || 'MyDispatch',
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'E-Mail konnte nicht gesendet werden' },
        { status: 500 }
      )
    }

    // Aktualisiere Status auf "sent"
    await supabase
      .from('quotes')
      .update({
        status: 'sent',
        sent_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    return NextResponse.json({ success: true, message: 'Angebot wurde versendet' })
  } catch (error: any) {
    console.error('[Quotes Send API] Error:', error)
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 })
  }
}
