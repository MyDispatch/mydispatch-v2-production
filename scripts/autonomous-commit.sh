#!/bin/bash

# 🤖 MYDISPATCH - AUTONOMOUS AUTOMATION SYSTEM
# Version: 1.0.0
# Purpose: Automatisierte Commits, Validierung & Deployment
# Status: PRODUCTION READY

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Logging
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[✓]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[⚠]${NC} $1"; }
log_error() { echo -e "${RED}[✗]${NC} $1"; }

echo ""
echo "=========================================="
echo "🤖 MYDISPATCH - AUTONOMOUS SYSTEM"
echo "=========================================="
echo ""

# ============================================
# PHASE 1: VALIDATION
# ============================================
log_info "Phase 1: Validating Environment..."

# Check if git is available
if ! command -v git &> /dev/null; then
    log_error "Git not found. Please install Git first."
    exit 1
fi

# Check if pnpm is available
if ! command -v pnpm &> /dev/null; then
    log_warn "pnpm not found. Installing..."
    npm install -g pnpm@latest
fi

# Check if in MyDispatch repository
if [ ! -f "package.json" ] || ! grep -q '"name":"my-v0-project"' package.json; then
    log_error "Not in MyDispatch repository root!"
    exit 1
fi

log_success "Environment validated"
echo ""

# ============================================
# PHASE 2: GIT STATUS CHECK
# ============================================
log_info "Phase 2: Checking Git Status..."

if [ -z "$(git status --porcelain)" ]; then
    log_warn "No changes detected. Nothing to commit."
    exit 0
fi

# Show changed files
echo "Changed files:"
git status --short
echo ""

# ============================================
# PHASE 3: LOCAL VALIDATION
# ============================================
log_info "Phase 3: Running Local Validation..."

# Lint
log_info "  → Running ESLint..."
if pnpm lint > /dev/null 2>&1; then
    log_success "  ✓ ESLint passed"
else
    log_warn "  ⚠ ESLint has issues (auto-fixing)..."
    pnpm lint --fix
fi

# TypeScript
log_info "  → Running TypeScript check..."
if pnpm type-check > /dev/null 2>&1; then
    log_success "  ✓ TypeScript check passed"
else
    log_error "  ✗ TypeScript check failed!"
    exit 1
fi

# Build
log_info "  → Running Build..."
if pnpm build > /dev/null 2>&1; then
    log_success "  ✓ Build successful"
else
    log_error "  ✗ Build failed!"
    exit 1
fi

echo ""

# ============================================
# PHASE 4: AUTO-COMMIT
# ============================================
log_info "Phase 4: Creating Commit..."

# Determine commit type and message
COMMIT_TYPE="docs"
COMMIT_SCOPE="framework"
COMMIT_MESSAGE="Add Master Agent Framework (v2.0) - Autonomous Implementation"

# Add all changes
git add .
log_success "All changes staged"

# Create commit
git commit -m "${COMMIT_TYPE}(${COMMIT_SCOPE}): ${COMMIT_MESSAGE}"
log_success "Commit created: ${COMMIT_TYPE}(${COMMIT_SCOPE})"

echo ""

# ============================================
# PHASE 5: GIT PUSH
# ============================================
log_info "Phase 5: Pushing to Origin..."

CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
log_info "  Branch: ${CURRENT_BRANCH}"

git push origin ${CURRENT_BRANCH}
log_success "Pushed to origin/${CURRENT_BRANCH}"

echo ""

# ============================================
# PHASE 6: GITHUB ACTIONS MONITORING
# ============================================
log_info "Phase 6: GitHub Actions Status..."

# Get latest commit SHA
COMMIT_SHA=$(git rev-parse HEAD)
log_info "  Commit SHA: ${COMMIT_SHA:0:7}"

log_success "Commit pushed successfully!"
echo ""
log_info "GitHub Actions will automatically:"
echo "  1. Run ESLint & TypeScript checks"
echo "  2. Build the application"
echo "  3. Run E2E tests"
echo "  4. Security scanning"
echo "  5. Deploy to Vercel (if main branch)"
echo ""

# ============================================
# PHASE 7: SUMMARY
# ============================================
echo "=========================================="
echo "✅ AUTONOMOUS COMMIT COMPLETE"
echo "=========================================="
echo ""
echo "📊 Summary:"
echo "  • Type: ${COMMIT_TYPE}"
echo "  • Scope: ${COMMIT_SCOPE}"
echo "  • Branch: ${CURRENT_BRANCH}"
echo "  • Commit: ${COMMIT_SHA:0:7}"
echo ""
echo "🔗 Next Steps:"
echo "  1. Monitor GitHub Actions: https://github.com/MyDispatch/mydispatch-v2-production/actions"
echo "  2. Check Vercel Deployment: https://vercel.com/mydispatch"
echo "  3. Review in GitHub: https://github.com/MyDispatch/mydispatch-v2-production/commit/${COMMIT_SHA}"
echo ""
echo "📚 Documentation:"
echo "  • MASTER_AGENT_PROMPT.md - Central specification"
echo "  • GETTING_STARTED.md - Quick start guide"
echo "  • DOCUMENTATION_INDEX.md - Navigation"
echo ""
echo "✨ Autonomous System Ready!"
echo ""
