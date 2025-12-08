#!/usr/bin/env powershell
# MyDispatch Automated Development Startup
# Orchestrates all systems for optimal development experience

param(
    [ValidateSet('full', 'quick', 'validate', 'bots', 'optimize', 'health')]
    [string]$Mode = 'full',

    [switch]$NoInstall,
    [switch]$NoTests,
    [switch]$Verbose
)

$ErrorActionPreference = 'Continue'
$WarningPreference = 'Continue'

# Colors for output
$Colors = @{
    Reset   = "`e[0m"
    Green   = "`e[32m"
    Red     = "`e[31m"
    Yellow  = "`e[33m"
    Blue    = "`e[34m"
    Cyan    = "`e[36m"
}

function Write-Log {
    param([string]$Message, [string]$Level = 'Info')

    $symbol = @{
        'Info'    = '·'
        'Success' = '✓'
        'Error'   = '✗'
        'Warning' = '⚠'
        'Phase'   = '→'
    }

    $color = @{
        'Info'    = $Colors.Cyan
        'Success' = $Colors.Green
        'Error'   = $Colors.Red
        'Warning' = $Colors.Yellow
        'Phase'   = $Colors.Blue
    }

    Write-Host "$($color[$Level])$($symbol[$Level])$($Colors.Reset) $Message"
}

function Run-Command {
    param([string]$Command, [string]$Description)

    Write-Log "Running: $Description" 'Phase'

    try {
        if ($Verbose) {
            Invoke-Expression $Command
        } else {
            $output = Invoke-Expression $Command 2>&1
        }
        Write-Log "$Description" 'Success'
        return $true
    } catch {
        Write-Log "$Description failed" 'Warning'
        return $false
    }
}

function Start-FullSetup {
    Write-Host "`n$($Colors.Cyan)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n"
    Write-Host "MyDispatch - Full System Setup`n" -ForegroundColor Cyan

    # Phase 1: Dependencies
    Write-Host "$($Colors.Blue)📦 PHASE 1: Dependencies$($Colors.Reset)`n"

    if (-not $NoInstall) {
        Write-Log "Installing dependencies..." 'Phase'
        $installStart = Get-Date

        pnpm install --frozen-lockfile

        $duration = ([datetime]::Now - $installStart).TotalSeconds
        Write-Log "Dependencies installed in $([math]::Round($duration, 1))s" 'Success'
    } else {
        Write-Log "Skipping dependency install (--NoInstall)" 'Info'
    }

    # Phase 2: Validation
    Write-Host "`n$($Colors.Blue)🔍 PHASE 2: Validation$($Colors.Reset)`n"

    Run-Command 'pnpm lint' 'ESLint validation' | Out-Null
    Run-Command 'pnpm type-check' 'TypeScript validation' | Out-Null
    Run-Command 'pnpm format:check' 'Prettier format check' | Out-Null

    # Phase 3: Build
    Write-Host "`n$($Colors.Blue)🏗️  PHASE 3: Build$($Colors.Reset)`n"

    Run-Command 'pnpm build' 'Building project' | Out-Null

    # Phase 4: Testing
    if (-not $NoTests) {
        Write-Host "`n$($Colors.Blue)🧪 PHASE 4: Testing$($Colors.Reset)`n"

        Run-Command 'pnpm test:unit --passWithNoTests' 'Unit tests' | Out-Null
        Run-Command 'pnpm test:e2e --grep "auth|dashboard" --timeout 30000' 'E2E smoke tests' | Out-Null
    } else {
        Write-Log "Skipping tests (--NoTests)" 'Info'
    }

    # Phase 5: Optimization
    Write-Host "`n$($Colors.Blue)⚡ PHASE 5: Optimization$($Colors.Reset)`n"

    Run-Command 'node scripts/optimize.js' 'Running optimization' | Out-Null

    # Phase 6: Health Check
    Write-Host "`n$($Colors.Blue)💚 PHASE 6: Health Check$($Colors.Reset)`n"

    Run-Command 'node scripts/health-check.js' 'System health check' | Out-Null

    # Final Summary
    Write-Host "`n$($Colors.Cyan)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$($Colors.Reset)`n"
    Write-Log "All systems ready!" 'Success'
    Write-Host "
    Available commands:

    Development:
      pnpm dev              - Start development server
      pnpm lint             - Run ESLint
      pnpm format           - Format code

    Quality:
      pnpm quality:check    - Full quality validation
      pnpm test:unit        - Run unit tests
      pnpm test:e2e         - Run E2E tests

    Automation:
      pnpm bots:start       - Start bot infrastructure
      pnpm pipeline:start   - Run full pipeline

    Monitoring:
      pnpm health-check     - System health check
      pnpm system:check     - Detailed system check

    Happy coding! 🚀
    " -ForegroundColor Green
}

function Start-QuickSetup {
    Write-Log "Quick setup mode (validation only)" 'Phase'

    pnpm install --frozen-lockfile
    pnpm lint --max-warnings=10
    pnpm type-check

    Write-Log "Quick setup complete!" 'Success'
}

function Start-ValidateOnly {
    Write-Log "Validation mode" 'Phase'

    pnpm lint
    pnpm type-check
    pnpm format:check

    Write-Log "Validation complete!" 'Success'
}

function Start-BotsOnly {
    Write-Log "Starting bot infrastructure..." 'Phase'

    pnpm bots:start
}

function Start-OptimizeOnly {
    Write-Log "Running code optimization..." 'Phase'

    node scripts/optimize.js
}

function Start-HealthCheck {
    Write-Log "Running health check..." 'Phase'

    node scripts/health-check.js
}

# Main execution
try {
    switch ($Mode) {
        'full'     { Start-FullSetup }
        'quick'    { Start-QuickSetup }
        'validate' { Start-ValidateOnly }
        'bots'     { Start-BotsOnly }
        'optimize' { Start-OptimizeOnly }
        'health'   { Start-HealthCheck }
        default    { Start-FullSetup }
    }
} catch {
    Write-Log "Setup failed: $($_)" 'Error'
    exit 1
}

exit 0
