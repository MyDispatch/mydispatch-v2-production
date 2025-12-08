export const dynamic = 'force-dynamic'

/**
 * QUOTES API - GET/POST Angebote
 * ==============================
 * Erstellt und listet Angebote für ein Unternehmen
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
      .select("company_id")
      .eq("id", user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: "Kein Unternehmen zugeordnet" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const customerId = searchParams.get("customer_id")

    let query = supabase
      .from("quotes")
      .select(`
        *,
        customer:customers(id, first_name, last_name, email, salutation, phone)
      `)
      .eq("company_id", profile.company_id)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    if (customerId) {
      query = query.eq("customer_id", customerId)
    }

    const { data: quotes, error } = await query

    if (error) {
      console.error("[Quotes API] Error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ quotes })
  } catch (error: any) {
    console.error("[Quotes API] Unexpected error:", error)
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
      .select("company_id")
      .eq("id", user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: "Kein Unternehmen zugeordnet" }, { status: 403 })
    }

    const body = await request.json()
    const { customer_id, items, description, valid_until, notes } = body

    // Validierung
    if (!customer_id) {
      return NextResponse.json({ error: "Kunde ist erforderlich" }, { status: 400 })
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Mindestens ein Posten ist erforderlich" }, { status: 400 })
    }

    // Berechne Gesamtbetrag
    const totalAmount = items.reduce((sum: number, item: any) => {
      return sum + (item.quantity || 1) * (item.unit_price || 0)
    }, 0)

    // Generiere Angebotsnummer
    const { count } = await supabase
      .from("quotes")
      .select("*", { count: "exact", head: true })
      .eq("company_id", profile.company_id)

    const quoteNumber = `ANG-${new Date().getFullYear()}-${String((count || 0) + 1).padStart(5, "0")}`

    // Erstelle Angebot
    const { data: quote, error } = await supabase
      .from("quotes")
      .insert({
        company_id: profile.company_id,
        customer_id,
        quote_number: quoteNumber,
        items,
        description,
        total_amount: totalAmount,
        valid_until: valid_until || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 Tage
        notes,
        status: "draft",
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error("[Quotes API] Insert error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ quote }, { status: 201 })
  } catch (error: any) {
    console.error("[Quotes API] Unexpected error:", error)
    return NextResponse.json({ error: "Interner Serverfehler" }, { status: 500 })
  }
}
