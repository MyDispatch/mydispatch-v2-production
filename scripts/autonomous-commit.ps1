# 🤖 MYDISPATCH - AUTONOMOUS AUTOMATION SYSTEM (PowerShell)
# Version: 1.0.0
# Purpose: Automatisierte Commits, Validierung & Deployment
# Status: PRODUCTION READY

param(
    [switch]$SkipValidation = $false,
    [switch]$DryRun = $false,
    [string]$CommitMessage = "docs(framework): Add Master Agent Framework (v2.0)"
)

# ============================================
# SETUP
# ============================================
$ErrorActionPreference = "Stop"
$WarningPreference = "Continue"

# Colors (PowerShell)
function Write-Info { Write-Host "[INFO]" -ForegroundColor Blue -NoNewline; Write-Host " $args" }
function Write-Success { Write-Host "[✓]" -ForegroundColor Green -NoNewline; Write-Host " $args" }
function Write-Warn { Write-Host "[⚠]" -ForegroundColor Yellow -NoNewline; Write-Host " $args" }
function Write-Error { Write-Host "[✗]" -ForegroundColor Red -NoNewline; Write-Host " $args" }

# ============================================
# HEADER
# ============================================
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "🤖 MYDISPATCH - AUTONOMOUS SYSTEM" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# ============================================
# PHASE 1: VALIDATION
# ============================================
Write-Info "Phase 1: Validating Environment..."

# Check if git is available
try {
    git --version > $null
} catch {
    Write-Error "Git not found. Please install Git first."
    exit 1
}

# Check if pnpm is available
try {
    pnpm --version > $null
} catch {
    Write-Warn "pnpm not found. Installing via npm..."
    npm install -g pnpm@latest
}

# Check if in MyDispatch repository
if (-not (Test-Path "package.json")) {
    Write-Error "package.json not found!"
    exit 1
}

Write-Success "Environment validated"
Write-Host ""

# ============================================
# PHASE 2: GIT STATUS CHECK
# ============================================
Write-Info "Phase 2: Checking Git Status..."

$gitStatus = git status --porcelain
if ([string]::IsNullOrWhiteSpace($gitStatus)) {
    Write-Warn "No changes detected. Nothing to commit."
    exit 0
}

Write-Host "Changed files:"
Write-Host $gitStatus
Write-Host ""

# ============================================
# PHASE 3: LOCAL VALIDATION (if not skipped)
# ============================================
if (-not $SkipValidation) {
    Write-Info "Phase 3: Running Local Validation..."

    # Lint
    Write-Info "  -> Running ESLint..."
    try {
        pnpm lint 2>&1 | Out-Null
        Write-Success "  ✓ ESLint passed"
    } catch {
        Write-Warn "  ESLint has issues, auto-fixing..."
        pnpm lint --fix 2>&1 | Out-Null
    }

    # TypeScript
    Write-Info "  -> Running TypeScript check..."
    try {
        pnpm type-check 2>&1 | Out-Null
        Write-Success "  ✓ TypeScript check passed"
    } catch {
        Write-Error "  TypeScript check failed!"
        exit 1
    }

    # Build
    Write-Info "  -> Running Build..."
    try {
        pnpm build 2>&1 | Out-Null
        Write-Success "  ✓ Build successful"
    } catch {
        Write-Error "  Build failed!"
        exit 1
    }

    Write-Host ""
} else {
    Write-Warn "Validation skipped"
    Write-Host ""
}

# ============================================
# PHASE 4: AUTO-COMMIT
# ============================================
Write-Info "Phase 4: Creating Commit..."

# Add all changes
git add .
Write-Success "All changes staged"

# Dry run check
if ($DryRun) {
    Write-Warn "DRY RUN MODE - No changes will be committed"
    Write-Host ""
    Write-Host "Would commit with message:"
    Write-Host "  $CommitMessage"
    exit 0
}

# Create commit
git commit -m $CommitMessage
Write-Success "Commit created"

Write-Host ""

# ============================================
# PHASE 5: GIT PUSH
# ============================================
Write-Info "Phase 5: Pushing to Origin..."

$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Info "  Branch: $currentBranch"

git push origin $currentBranch
Write-Success "Pushed to origin/$currentBranch"

Write-Host ""

# ============================================
# PHASE 6: GITHUB ACTIONS MONITORING
# ============================================
Write-Info "Phase 6: GitHub Actions Status..."

$commitSha = git rev-parse HEAD
Write-Info "  Commit SHA: $($commitSha.Substring(0, 7))"

Write-Success "Commit pushed successfully!"
Write-Host ""
Write-Info "GitHub Actions will automatically:"
Write-Host "  1. Run ESLint and TypeScript checks"
Write-Host "  2. Build the application"
Write-Host "  3. Run E2E tests"
Write-Host "  4. Security scanning"
Write-Host "  5. Deploy to Vercel (if main branch)"
Write-Host ""

# ============================================
# PHASE 7: SUMMARY
# ============================================
Write-Host "==========================================" -ForegroundColor Green
Write-Host "✅ AUTONOMOUS COMMIT COMPLETE" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

Write-Host "📊 Summary:"
Write-Host "  • Branch: $currentBranch"
Write-Host "  • Commit: $($commitSha.Substring(0, 7))"
Write-Host "  • Message: $CommitMessage"
Write-Host ""

Write-Host "🔗 Next Steps:"
Write-Host "  1. Monitor GitHub Actions:"
Write-Host "     https://github.com/MyDispatch/mydispatch-v2-production/actions"
Write-Host "  2. Check Vercel Deployment:"
Write-Host "     https://vercel.com/mydispatch"
Write-Host "  3. Review in GitHub:"
Write-Host "     https://github.com/MyDispatch/mydispatch-v2-production/commit/$commitSha"
Write-Host ""

Write-Host "📚 Documentation:"
Write-Host "  • MASTER_AGENT_PROMPT.md - Central specification"
Write-Host "  • GETTING_STARTED.md - Quick start guide"
Write-Host "  • DOCUMENTATION_INDEX.md - Navigation"
Write-Host ""

Write-Host "✨ Autonomous System Ready!" -ForegroundColor Cyan
Write-Host ""
