/**
 * HEALTH CHECK API
 * ================
 * Endpoint: /api/health
 *
 * Prüft die Gesundheit aller kritischen Systeme
 */

import { NextResponse } from "next/server"
import { runHealthCheck } from "@/lib/health/check"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET() {
  const { payload, statusCode } = await runHealthCheck()
  return NextResponse.json(payload, { status: statusCode })
}
