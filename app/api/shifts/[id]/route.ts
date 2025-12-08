export const dynamic = 'force-dynamic'

/**
 * SHIFTS API - GET/PUT/DELETE einzelne Schicht
 * =============================================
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

    const { data: shift, error } = await supabase
      .from('driver_shifts')
      .select(
        `
        *,
        driver:drivers(id, first_name, last_name, phone, email)
      `
      )
      .eq('id', id)
      .eq('company_id', profile.company_id)
      .single()

    if (error || !shift) {
      return NextResponse.json({ error: 'Schicht nicht gefunden' }, { status: 404 })
    }

    return NextResponse.json({ shift })
  } catch (error: any) {
    console.error('[Shifts API] Error:', error)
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
      .select('company_id, role')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Kein Unternehmen zugeordnet' }, { status: 403 })
    }

    const body = await request.json()
    const {
      status,
      shift_end,
      notes,
      admin_notes,
      total_bookings,
      total_revenue,
      total_distance_km,
    } = body

    let updateData: any = { updated_at: new Date().toISOString() }

    if (status) updateData.status = status
    if (shift_end) updateData.shift_end = shift_end
    if (notes !== undefined) updateData.notes = notes
    if (admin_notes !== undefined) updateData.admin_notes = admin_notes
    if (total_bookings !== undefined) updateData.total_bookings = total_bookings
    if (total_revenue !== undefined) updateData.total_revenue = total_revenue
    if (total_distance_km !== undefined) updateData.total_distance_km = total_distance_km

    const { data: shift, error } = await supabase
      .from('driver_shifts')
      .update(updateData)
      .eq('id', id)
      .eq('company_id', profile.company_id)
      .select(
        `
        *,
        driver:drivers(id, first_name, last_name)
      `
      )
      .single()

    if (error) {
      console.error('[Shifts API] Update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ shift })
  } catch (error: any) {
    console.error('[Shifts API] Error:', error)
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
      .select('company_id, role')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Kein Unternehmen zugeordnet' }, { status: 403 })
    }

    // Nur Admins können Schichten löschen
    if (!['owner', 'admin', 'master_admin'].includes(profile.role || '')) {
      return NextResponse.json({ error: 'Keine Berechtigung' }, { status: 403 })
    }

    const { error } = await supabase
      .from('driver_shifts')
      .delete()
      .eq('id', id)
      .eq('company_id', profile.company_id)

    if (error) {
      console.error('[Shifts API] Delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[Shifts API] Error:', error)
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 })
  }
}
