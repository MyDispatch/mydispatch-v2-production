# MyDispatch Development Environment Profile
# This file is loaded when a new PowerShell terminal opens in VSCode

Write-Host ""
Write-Host "MyDispatch v2.0.1 Development Environment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor DarkGray
Write-Host ""

# Quick Commands
function dev { pnpm dev }
function build { pnpm build }
function lint { pnpm lint }

# Git Shortcuts
function gs { git status --short }
function gp { git pull }
function gps { git push }

Write-Host "Quick commands: dev, build, lint, gs, gp, gps" -ForegroundColor DarkGray
Write-Host ""
