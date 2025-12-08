import { NextResponse } from "next/server"
import { BaseCronHandler, createCronResponse, createCronErrorResponse } from "@/lib/cron/base-cron-handler"

/**
 * Auto-Fix Cron Job - Täglich 3:00 UTC
 * Automatische Bug-Fixes für Codebase
 */
class AutoFixCronHandler extends BaseCronHandler {
  protected async execute(): Promise<any> {
    const { SystemBot } = await import("@/lib/ai/bots/system-bot")
    const systemBot = new SystemBot()

    const task = {
      id: `auto-fix-${Date.now()}`,
      type: "bug-fix" as const,
      description: "Automatische Bug-Fixes für gesamte Codebase",
      area: "system-maintenance",
    }

    const results = await systemBot.executeWithRecovery(task)

    return {
      task,
      results,
      timestamp: new Date().toISOString(),
    }
  }
}

// Vercel Cron Auth
function validateCronAuth(request: Request): boolean {
  const authHeader = request.headers.get("authorization")
  const vercelCronHeader = request.headers.get("x-vercel-cron")
  const expectedSecret = process.env.CRON_SECRET

  const isVercelCron = vercelCronHeader === "1"
  return isVercelCron || (expectedSecret && authHeader === `Bearer ${expectedSecret}`)
}

export async function GET(request: Request) {
  if (!validateCronAuth(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const handler = new AutoFixCronHandler({
      name: "auto-fix",
      maxRetries: 2,
      timeoutMs: 50000,
      notifyOnError: true,
      notifyOnSuccess: false,
      criticalJob: false,
    })

    const result = await handler.executeWithRecovery()

    return NextResponse.json(
      createCronResponse(result),
      { status: result.success ? 200 : 500 }
    )
  } catch (error) {
    return NextResponse.json(
      createCronErrorResponse("auto-fix", error as Error, 500),
      { status: 500 }
    )
  }
}
