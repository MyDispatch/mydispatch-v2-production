import { NextResponse } from 'next/server'

// Dieser Key ist per Domain-Restriction geschuetzt und kann nur von autorisierten Domains verwendet werden
// Security: Use environment variables - domain-restricted keys only
const GOOGLE_MAPS_API_KEY =
  process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

export async function GET() {
  return NextResponse.json({
    apiKey: GOOGLE_MAPS_API_KEY,
    isConfigured: true,
  })
}
