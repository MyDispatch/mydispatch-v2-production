export const dynamic = 'force-dynamic'

﻿/**
 * MYDISPATCH SETTINGS API
 * =======================
 * Endpoint: /api/settings
 * 
 * GET  - Hole aktuelle Einstellungen
 * POST - Aktualisiere Einstellungen
 */

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

// Validierung für Company-Daten
function validateCompanyData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  // Pflichtfelder prüfen
  if (!data.name || data.name.trim().length < 2) {
    errors.push("Firmenname muss mindestens 2 Zeichen haben")
  }
  
  // E-Mail validieren
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Ungültiges E-Mail-Format")
  }
  
  // IBAN validieren (wenn vorhanden)
  if (data.bank_info?.iban) {
    const iban = data.bank_info.iban.replace(/\s/g, "").toUpperCase()
    if (iban.length < 15 || iban.length > 34) {
      errors.push("Ungültiges IBAN-Format")
    }
  }
  
  // URL-Slug validieren
  if (data.company_slug && !/^[a-z0-9-]+$/.test(data.company_slug)) {
    errors.push("Slug darf nur Kleinbuchstaben, Zahlen und Bindestriche enthalten")
  }
  
  return { valid: errors.length === 0, errors }
}

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      )
    }
    
    // Hole Profil mit Company
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single()
    
    if (profileError || !profile?.company_id) {
      return NextResponse.json(
        { error: "Kein Unternehmen gefunden" },
        { status: 404 }
      )
    }
    
    // Hole Company-Daten
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("*")
      .eq("id", profile.company_id)
      .single()
    
    if (companyError) {
      console.error("[Settings API] Company fetch error:", companyError)
      return NextResponse.json(
        { error: "Fehler beim Laden der Einstellungen" },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: company,
      role: profile.role
    })
    
  } catch (error) {
    console.error("[Settings API] Error:", error)
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      )
    }
    
    // Hole Profil
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single()
    
    if (profileError || !profile?.company_id) {
      return NextResponse.json(
        { error: "Kein Unternehmen gefunden" },
        { status: 404 }
      )
    }
    
    // Nur Owner und Admin dürfen speichern
    if (!["owner", "admin"].includes(profile.role || "")) {
      return NextResponse.json(
        { error: "Keine Berechtigung zum Bearbeiten" },
        { status: 403 }
      )
    }
    
    const body = await request.json()
    
    // Validierung
    const validation = validateCompanyData(body)
    if (!validation.valid) {
      return NextResponse.json(
        { error: "Validierungsfehler", details: validation.errors },
        { status: 400 }
      )
    }
    
    // Bereite Update-Daten vor
    const updateData: any = {
      name: body.name || null,
      email: body.email || null,
      phone: body.phone || null,
      mobile: body.mobile || null,
      address: body.address || null,
      postal_code: body.zip || body.postal_code || null,
      city: body.city || null,
      owner_salutation: body.owner_salutation || null,
      owner_first_name: body.owner_first_name || null,
      owner_last_name: body.owner_last_name || null,
      company_slug: body.company_slug || null,
      landingpage_enabled: body.landingpage_enabled ?? false,
      widget_enabled: body.widget_enabled ?? false,
      landingpage_title: body.landingpage_title || null,
      landingpage_description: body.landingpage_description || null,
      landingpage_hero_text: body.landingpage_hero_text || null,
      widget_button_text: body.widget_button_text || null,
      widget_size: body.widget_size || "medium",
      branding: body.branding || {
        primary_color: body.primary_color || null,
        secondary_color: body.secondary_color || null,
        accent_color: body.accent_color || null,
      },
      contact_info: body.contact_info || {
        support_email: body.support_email || null,
        support_phone: body.support_phone || null,
        whatsapp: body.whatsapp || null,
      },
      bank_info: body.bank_info || {
        iban: body.iban || null,
        bic: body.bic || null,
        bank_name: body.bank_name || null,
      },
      legal_info: body.legal_info || {
        company_registration: body.company_registration || null,
        tax_id: body.tax_id || null,
        vat_id: body.vat_id || null,
      },
      is_small_business: body.is_small_business ?? false,
      small_business_note: body.small_business_note || null,
      opening_hours: body.opening_hours || {
        monday: body.monday || null,
        tuesday: body.tuesday || null,
        wednesday: body.wednesday || null,
        thursday: body.thursday || null,
        friday: body.friday || null,
        saturday: body.saturday || null,
        sunday: body.sunday || null,
      },
      minimum_lead_time: body.minimum_lead_time || 30,
      accepted_payment_methods: body.accepted_payment_methods || [],
      updated_at: new Date().toISOString()
    }
    
    console.log("[Settings API] Updating company:", profile.company_id)
    
    const { data, error } = await supabase
      .from("companies")
      .update(updateData)
      .eq("id", profile.company_id)
      .select()
    
    if (error) {
      console.error("[Settings API] Update error:", error)
      return NextResponse.json(
        { error: "Fehler beim Speichern", details: error.message },
        { status: 500 }
      )
    }
    
    // Revalidiere Landingpage wenn aktiviert
    if (updateData.landingpage_enabled && updateData.company_slug) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/revalidate?path=/c/${updateData.company_slug}`, {
          method: "POST"
        })
      } catch (e) {
        console.warn("[Settings API] Revalidation failed:", e)
      }
    }
    
    console.log("[Settings API] Update successful")
    
    return NextResponse.json({
      success: true,
      message: "Einstellungen erfolgreich gespeichert",
      data: data?.[0] || null
    })
    
  } catch (error) {
    console.error("[Settings API] Error:", error)
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    )
  }
}
