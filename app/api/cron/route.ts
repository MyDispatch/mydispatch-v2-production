import { NextResponse } from 'next/server';

/**
 * Haupt-Cron-Endpoint für Vercel Cron Jobs
 * Vercel sendet automatisch den x-vercel-cron Header bei Cron-Aufrufen
 */
export async function GET(request: Request) {
  // Vercel Cron Authentifizierung
  const authHeader = request.headers.get('authorization');
  const vercelCronHeader = request.headers.get('x-vercel-cron');
  const expectedSecret = process.env.CRON_SECRET;

  // Vercel Cron Jobs haben immer den x-vercel-cron Header = "1"
  const isVercelCron = vercelCronHeader === '1';

  // Erlaube: Vercel Cron ODER korrektes Bearer Token
  const isAuthorized = isVercelCron ||
    (expectedSecret && authHeader === `Bearer ${expectedSecret}`);

  if (!isAuthorized) {
    console.warn('[Cron] Unauthorized access attempt');
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Standard-Cron-Antwort
  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    message: 'Cron job executed successfully',
    source: isVercelCron ? 'vercel-cron' : 'manual'
  });
}
