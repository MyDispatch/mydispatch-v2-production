/**
 * QUOTES API - Angebot annehmen (Public Link)
 * ============================================
 */

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { jwtVerify } from "jose"

interface RouteParams {
  params: Promise<{ id: string }>
}

async function verifyQuoteToken(token: string, quoteId: string, expectedAction: "accept" | "reject"): Promise<boolean> {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "mydispatch-quote-secret-key")
    const { payload } = await jwtVerify(token, secret)

    return payload.quoteId === quoteId && payload.action === expectedAction
  } catch {
    return false
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const token = searchParams.get("token")

    if (!token) {
      return new NextResponse(renderErrorPage("Ungültiger Link"), {
        status: 400,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    // Verifiziere Token
    const isValid = await verifyQuoteToken(token, id, "accept")
    if (!isValid) {
      return new NextResponse(renderErrorPage("Der Link ist abgelaufen oder ungültig."), {
        status: 400,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    // Lade und aktualisiere Angebot
    const supabase = await createClient()

    const { data: quote, error: fetchError } = await supabase
      .from("quotes")
      .select("*, company:companies(name)")
      .eq("id", id)
      .single()

    if (fetchError || !quote) {
      return new NextResponse(renderErrorPage("Angebot nicht gefunden."), {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    if (quote.status === "accepted") {
      return new NextResponse(renderSuccessPage("Dieses Angebot wurde bereits angenommen.", quote.company?.name), {
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    if (quote.status === "rejected") {
      return new NextResponse(renderErrorPage("Dieses Angebot wurde bereits abgelehnt."), {
        status: 400,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    // Aktualisiere Status
    const { error: updateError } = await supabase
      .from("quotes")
      .update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("id", id)

    if (updateError) {
      return new NextResponse(renderErrorPage("Fehler beim Aktualisieren des Angebots."), {
        status: 500,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    }

    return new NextResponse(renderSuccessPage("Vielen Dank! Das Angebot wurde erfolgreich angenommen.", quote.company?.name), {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    })
  } catch (error: any) {
    console.error("[Quotes Accept API] Error:", error)
    return new NextResponse(renderErrorPage("Ein unerwarteter Fehler ist aufgetreten."), {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    })
  }
}

function renderSuccessPage(message: string, companyName?: string): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Angebot angenommen - ${companyName || "MyDispatch"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 20px; }
    .container { background: white; border-radius: 16px; padding: 48px; max-width: 480px; text-align: center; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .icon { width: 80px; height: 80px; background: #22c55e; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
    .icon svg { width: 40px; height: 40px; color: white; }
    h1 { color: #166534; font-size: 24px; margin-bottom: 16px; }
    p { color: #4b5563; line-height: 1.6; }
    .company { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
    </div>
    <h1>Angebot angenommen</h1>
    <p>${message}</p>
    <p class="company">Mit freundlichen Grüßen<br><strong>${companyName || "Ihr MyDispatch-Partner"}</strong></p>
  </div>
</body>
</html>`
}

function renderErrorPage(message: string): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fehler - MyDispatch</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); padding: 20px; }
    .container { background: white; border-radius: 16px; padding: 48px; max-width: 480px; text-align: center; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .icon { width: 80px; height: 80px; background: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
    .icon svg { width: 40px; height: 40px; color: white; }
    h1 { color: #991b1b; font-size: 24px; margin-bottom: 16px; }
    p { color: #4b5563; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
    </div>
    <h1>Fehler</h1>
    <p>${message}</p>
  </div>
</body>
</html>`
}
