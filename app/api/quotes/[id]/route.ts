export const dynamic = 'force-dynamic'

/**
 * QUOTES API - GET/PUT/DELETE einzelnes Angebot
 * ==============================================
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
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

    const { data: quote, error } = await supabase
      .from('quotes')
      .select(
        `
        *,
        customer:customers(id, first_name, last_name, email, salutation, phone, address, postal_code, city)
      `
      )
      .eq('id', id)
      .eq('company_id', profile.company_id)
      .single()

    if (error || !quote) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 })
    }

    return NextResponse.json({ quote })
  } catch (error: any) {
    console.error('[Quotes API] Error:', error)
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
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

    const body = await request.json()
    const { items, description, valid_until, notes, status } = body

    // Berechne Gesamtbetrag falls items aktualisiert
    let updateData: any = { updated_at: new Date().toISOString() }

    if (items) {
      updateData.items = items
      updateData.total_amount = items.reduce((sum: number, item: any) => {
        return sum + (item.quantity || 1) * (item.unit_price || 0)
      }, 0)
    }

    if (description !== undefined) updateData.description = description
    if (valid_until) updateData.valid_until = valid_until
    if (notes !== undefined) updateData.notes = notes
    if (status) updateData.status = status

    const { data: quote, error } = await supabase
      .from('quotes')
      .update(updateData)
      .eq('id', id)
      .eq('company_id', profile.company_id)
      .select()
      .single()

    if (error) {
      console.error('[Quotes API] Update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ quote })
  } catch (error: any) {
    console.error('[Quotes API] Error:', error)
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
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

    const { error } = await supabase
      .from('quotes')
      .delete()
      .eq('id', id)
      .eq('company_id', profile.company_id)

    if (error) {
      console.error('[Quotes API] Delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[Quotes API] Error:', error)
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 })
  }
}
