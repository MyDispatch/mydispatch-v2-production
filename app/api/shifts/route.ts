export const dynamic = 'force-dynamic'

/**
 * SHIFTS API - GET/POST Fahrer-Schichten
 * ======================================
 */

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: "Kein Unternehmen zugeordnet" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const driverId = searchParams.get("driver_id")
    const dateFrom = searchParams.get("date_from")
    const dateTo = searchParams.get("date_to")

    let query = supabase
      .from("driver_shifts")
      .select(`
        *,
        driver:drivers(id, first_name, last_name, phone, email)
      `)
      .eq("company_id", profile.company_id)
      .order("shift_start", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    if (driverId) {
      query = query.eq("driver_id", driverId)
    }

    if (dateFrom) {
      query = query.gte("shift_start", dateFrom)
    }

    if (dateTo) {
      query = query.lte("shift_start", dateTo)
    }

    const { data: shifts, error } = await query.limit(100)

    if (error) {
      console.error("[Shifts API] Error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ shifts })
  } catch (error: any) {
    console.error("[Shifts API] Unexpected error:", error)
    return NextResponse.json({ error: "Interner Serverfehler" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: "Kein Unternehmen zugeordnet" }, { status: 403 })
    }

    // Nur Admins können Schichten erstellen
    if (!["owner", "admin", "master_admin"].includes(profile.role || "")) {
      return NextResponse.json({ error: "Keine Berechtigung" }, { status: 403 })
    }

    const body = await request.json()
    const { driver_id, shift_start, shift_end, notes } = body

    if (!driver_id || !shift_start) {
      return NextResponse.json({ error: "Fahrer und Startzeit sind erforderlich" }, { status: 400 })
    }

    const { data: shift, error } = await supabase
      .from("driver_shifts")
      .insert({
        company_id: profile.company_id,
        driver_id,
        shift_start,
        shift_end,
        notes,
        status: "scheduled",
      })
      .select(`
        *,
        driver:drivers(id, first_name, last_name)
      `)
      .single()

    if (error) {
      console.error("[Shifts API] Insert error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ shift }, { status: 201 })
  } catch (error: any) {
    console.error("[Shifts API] Unexpected error:", error)
    return NextResponse.json({ error: "Interner Serverfehler" }, { status: 500 })
  }
}
