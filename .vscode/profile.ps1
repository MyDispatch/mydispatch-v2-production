# 🔧 VSCode PowerShell Terminal Profile

# Automatisch geladen bei jedem neuen Terminal in diesem Projekt
# Location: C:\Users\pcour\MyDispatch_Fresh_Clone_20251208_212917\.vscode\profile.ps1

Write-Host "`n🚀 MyDispatch v2.0.1 Development Environment" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor DarkGray

# ✅ Quick Commands
function dev { pnpm dev }
function build { pnpm build }
function lint { pnpm lint }
function typecheck { pnpm type-check }
function test { pnpm test:e2e }
function quality { pnpm quality:check }

# 📦 Git Shortcuts
function gs { git status --short }
function gl { git log --oneline -10 }
function gp { git pull }
function gps { git push }
function gc { param($msg) git commit -m $msg }

# 🔍 Health Checks
function health-check {
    Write-Host "`n🔍 System Health Check..." -ForegroundColor Yellow
    Write-Host "  Git:" -NoNewline; git status --porcelain 2>&1 | Out-Null; if($?) { Write-Host " ✅" -ForegroundColor Green } else { Write-Host " ❌" -ForegroundColor Red }
    Write-Host "  Node:" -NoNewline; node --version 2>&1 | Out-Null; if($?) { Write-Host " ✅ $(node --version)" -ForegroundColor Green } else { Write-Host " ❌" -ForegroundColor Red }
    Write-Host "  pnpm:" -NoNewline; pnpm --version 2>&1 | Out-Null; if($?) { Write-Host " ✅ $(pnpm --version)" -ForegroundColor Green } else { Write-Host " ❌" -ForegroundColor Red }
    Write-Host "  Next.js:" -NoNewline; Test-Path "node_modules/next" | Out-Null; if($?) { Write-Host " ✅ Installed" -ForegroundColor Green } else { Write-Host " ❌" -ForegroundColor Red }
}

# 🧹 Clean Commands
function clean-build {
    Write-Host "🧹 Cleaning build artifacts..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force node_modules/.cache -ErrorAction SilentlyContinue
    Write-Host "✅ Clean complete" -ForegroundColor Green
}

function clean-all {
    Write-Host "🧹 Deep clean (node_modules + build)..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force pnpm-lock.yaml -ErrorAction SilentlyContinue
    Write-Host "✅ Deep clean complete. Run 'pnpm install' to reinstall." -ForegroundColor Green
}

# 📊 Project Info
function info {
    Write-Host "`n📊 Project Information" -ForegroundColor Cyan
    Write-Host "══════════════════════`n" -ForegroundColor DarkGray
    Write-Host "Project:    MyDispatch v2.0.1" -ForegroundColor White
    Write-Host "Tech Stack: Next.js 16, React 19, TypeScript 5" -ForegroundColor White
    Write-Host "Database:   Supabase (Frankfurt)" -ForegroundColor White
    Write-Host "Production: https://my-dispatch.de" -ForegroundColor Yellow
    Write-Host "`nQuick Commands:" -ForegroundColor Cyan
    Write-Host "  dev          - Start dev server" -ForegroundColor DarkGray
    Write-Host "  build        - Production build" -ForegroundColor DarkGray
    Write-Host "  lint         - Run ESLint" -ForegroundColor DarkGray
    Write-Host "  typecheck    - TypeScript check" -ForegroundColor DarkGray
    Write-Host "  test         - Run E2E tests" -ForegroundColor DarkGray
    Write-Host "  quality      - Full quality check" -ForegroundColor DarkGray
    Write-Host "  health-check - System health" -ForegroundColor DarkGray
    Write-Host "  info         - This help" -ForegroundColor DarkGray
}

# 🚀 Auto-check on startup
health-check

Write-Host "`n💡 Type 'info' for available commands`n" -ForegroundColor DarkGray
