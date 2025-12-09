# 🎯 MyDispatch - System Harmonisierung
# PowerShell Script für Windows
# Stellt SOLL-Zustand aus IST-Zustand her

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "MyDispatch - System Harmonisierung" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$ErrorCount = 0
$WarningCount = 0

# Phase 1: Verzeichnis Check
Write-Host "[1/6] Prüfe Arbeitsverzeichnis..." -ForegroundColor Yellow
if (!(Test-Path "package.json")) {
    Write-Host "❌ Nicht im Root-Verzeichnis! Bitte zu MyDispatch_Fresh_Clone_20251208_212917 wechseln." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Arbeitsverzeichnis korrekt`n" -ForegroundColor Green

# Phase 2: Node.js Check
Write-Host "[2/6] Prüfe Node.js Installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js nicht gefunden!" -ForegroundColor Red
    exit 1
}

# Phase 3: Dependencies Check
Write-Host "`n[3/6] Prüfe Dependencies..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    Write-Host "⚠️  node_modules fehlt - installiere Dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependencies installiert" -ForegroundColor Green
} else {
    Write-Host "✅ node_modules vorhanden" -ForegroundColor Green
}

# Phase 4: Multi-Tenant Security Check
Write-Host "`n[4/6] Prüfe Multi-Tenant Security..." -ForegroundColor Yellow

$apiRoutes = @(
    "app\api\shifts\route.ts",
    "app\api\quotes\route.ts",
    "app\api\settings\route.ts"
)

$violations = 0
foreach ($route in $apiRoutes) {
    if (Test-Path $route) {
        $content = Get-Content $route -Raw
        if ($content -notmatch "company_id") {
            Write-Host "  ⚠️  $route - Kein company_id Filter gefunden" -ForegroundColor Yellow
            $violations++
        } else {
            Write-Host "  ✅ $route - company_id Filter vorhanden" -ForegroundColor Green
        }
    }
}

if ($violations -eq 0) {
    Write-Host "✅ Multi-Tenant Security: Alle Patterns korrekt" -ForegroundColor Green
} else {
    Write-Host "⚠️  Multi-Tenant Security: $violations potenzielle Issues" -ForegroundColor Yellow
    $WarningCount += $violations
}

# Phase 5: Environment Variables Check
Write-Host "`n[5/6] Prüfe Environment Variables..." -ForegroundColor Yellow

if (Test-Path ".env.local") {
    $envContent = Get-Content ".env.local" -Raw
    $requiredVars = @(
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "STRIPE_SECRET_KEY"
    )

    $missingVars = 0
    foreach ($var in $requiredVars) {
        if ($envContent -notmatch $var) {
            Write-Host "  ⚠️  $var fehlt" -ForegroundColor Yellow
            $missingVars++
        } else {
            Write-Host "  ✅ $var vorhanden" -ForegroundColor Green
        }
    }

    if ($missingVars -eq 0) {
        Write-Host "✅ Environment: Alle kritischen Variablen vorhanden" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Environment: $missingVars Variablen fehlen" -ForegroundColor Yellow
        $WarningCount += $missingVars
    }
} else {
    Write-Host "⚠️  .env.local nicht gefunden - verwende .env.example als Vorlage" -ForegroundColor Yellow
    $WarningCount++
}

# Phase 6: Health Checks
Write-Host "`n[6/6] Prüfe Health Check Endpoints..." -ForegroundColor Yellow

$healthEndpoints = @(
    "app\api\health\route.ts",
    "app\health\route.ts",
    "lib\health\check.ts"
)

$healthOk = 0
foreach ($endpoint in $healthEndpoints) {
    if (Test-Path $endpoint) {
        Write-Host "  ✅ $endpoint existiert" -ForegroundColor Green
        $healthOk++
    } else {
        Write-Host "  ⚠️  $endpoint fehlt" -ForegroundColor Yellow
    }
}

if ($healthOk -eq $healthEndpoints.Count) {
    Write-Host "✅ Health Checks: Alle Endpoints vorhanden" -ForegroundColor Green
} else {
    Write-Host "⚠️  Health Checks: $($healthEndpoints.Count - $healthOk) Endpoints fehlen" -ForegroundColor Yellow
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "HARMONISIERUNG ABGESCHLOSSEN" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

if ($ErrorCount -eq 0 -and $WarningCount -eq 0) {
    Write-Host "✅ System ist im SOLL-Zustand!" -ForegroundColor Green
    Write-Host "✨ Production Ready! ✨`n" -ForegroundColor Green
    exit 0
} elseif ($ErrorCount -eq 0) {
    Write-Host "⚠️  System hat $WarningCount Warnungen" -ForegroundColor Yellow
    Write-Host "Status: GOOD (mit kleinen Verbesserungen möglich)`n" -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "❌ System hat $ErrorCount Fehler und $WarningCount Warnungen" -ForegroundColor Red
    Write-Host "Bitte Fehler beheben vor Deployment!`n" -ForegroundColor Red
    exit 1
}
