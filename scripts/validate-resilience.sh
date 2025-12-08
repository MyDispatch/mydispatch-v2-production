#!/bin/bash

# ============================================
# Resilience System Deployment Validation
# ============================================
# Validates that all resilience components are properly configured

set -e

echo "🔍 Starting Resilience System Validation..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# ============================================
# 1. Check Environment Variables
# ============================================
echo "📋 Checking Environment Variables..."

check_env() {
  local var=$1
  local required=$2

  if [ -z "${!var}" ]; then
    if [ "$required" = "true" ]; then
      echo -e "${RED}❌ Missing REQUIRED: $var${NC}"
      ((ERRORS++))
    else
      echo -e "${YELLOW}⚠️  Missing OPTIONAL: $var${NC}"
      ((WARNINGS++))
    fi
  else
    echo -e "${GREEN}✅ Found: $var${NC}"
  fi
}

# Required variables
check_env "NEXT_PUBLIC_SUPABASE_URL" "true"
check_env "SUPABASE_SERVICE_ROLE_KEY" "true"
check_env "STRIPE_SECRET_KEY" "true"
check_env "HUGGINGFACE_API_KEY" "true"
check_env "RESEND_API_KEY" "true"

# Resilience system variables
check_env "CRON_SECRET" "true"
check_env "ADMIN_SECRET" "false"
check_env "DEEPINFRA_API_KEY" "false"
check_env "LOG_LEVEL" "false"

echo ""

# ============================================
# 2. Check Configuration Files
# ============================================
echo "📁 Checking Configuration Files..."

check_file() {
  local file=$1
  local required=$2

  if [ -f "$file" ]; then
    echo -e "${GREEN}✅ Found: $file${NC}"
  else
    if [ "$required" = "true" ]; then
      echo -e "${RED}❌ Missing REQUIRED: $file${NC}"
      ((ERRORS++))
    else
      echo -e "${YELLOW}⚠️  Missing OPTIONAL: $file${NC}"
      ((WARNINGS++))
    fi
  fi
}

check_file "config/mcp-resilience.json" "true"
check_file "config/mcp-complete.json" "false"
check_file "docs/RESILIENCE_SYSTEM.md" "true"

echo ""

# ============================================
# 3. Check TypeScript Types & Build
# ============================================
echo "🔨 Checking TypeScript..."

if npm run build > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Build successful${NC}"
else
  echo -e "${RED}❌ Build failed - check TypeScript errors${NC}"
  ((ERRORS++))
fi

echo ""

# ============================================
# 4. Check Resilience Library Files
# ============================================
echo "📚 Checking Resilience Library Files..."

check_file "lib/resilience/circuit-breaker.ts" "true"
check_file "lib/resilience/retry-policy.ts" "true"
check_file "lib/resilience/health-monitor.ts" "true"
check_file "lib/resilience/mcp-client-wrapper.ts" "true"
check_file "lib/resilience/initialization.ts" "true"
check_file "lib/resilience/deepinfra-client.ts" "false"
check_file "lib/logging/structured-logger.ts" "true"
check_file "lib/cron/base-cron-handler.ts" "true"
check_file "lib/ai/model-router.ts" "true"

echo ""

# ============================================
# 5. Check API Routes
# ============================================
echo "🌐 Checking API Routes..."

check_file "app/api/health/mcp/route.ts" "true"
check_file "app/api/cron/bot-monitor/route.ts" "true"
check_file "app/api/cron/auto-fix/route.ts" "true"

echo ""

# ============================================
# 6. Check Dashboard
# ============================================
echo "📊 Checking Admin Dashboard..."

check_file "app/admin/mcp-health/page.tsx" "true"

echo ""

# ============================================
# 7. Validate JSON Configuration
# ============================================
echo "✓ Validating JSON Configuration..."

if command -v jq &> /dev/null; then
  if jq empty < config/mcp-resilience.json 2>/dev/null; then
    echo -e "${GREEN}✅ mcp-resilience.json is valid JSON${NC}"
  else
    echo -e "${RED}❌ mcp-resilience.json is invalid JSON${NC}"
    ((ERRORS++))
  fi
else
  echo -e "${YELLOW}⚠️  jq not found, skipping JSON validation${NC}"
fi

echo ""

# ============================================
# 8. Check Test Files
# ============================================
echo "🧪 Checking Test Files..."

check_file "e2e/resilience.spec.ts" "false"

echo ""

# ============================================
# 9. Health Check Endpoints
# ============================================
echo "🏥 Checking Health Endpoints..."

if [ "$NODE_ENV" = "production" ]; then
  if curl -s http://localhost:3000/api/health/mcp > /dev/null 2>&1; then
    echo -e "${GREEN}✅ /api/health/mcp is responding${NC}"
  else
    echo -e "${YELLOW}⚠️  /api/health/mcp not responding (app may not be running)${NC}"
  fi
else
  echo -e "${YELLOW}⚠️  Skipping health check (not in production)${NC}"
fi

echo ""

# ============================================
# Final Summary
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 VALIDATION SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}✅ All critical checks passed!${NC}"
else
  echo -e "${RED}❌ $ERRORS critical error(s) found${NC}"
fi

if [ $WARNINGS -gt 0 ]; then
  echo -e "${YELLOW}⚠️  $WARNINGS warning(s) - review optional configurations${NC}"
fi

echo ""

# ============================================
# Deployment Readiness
# ============================================
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${GREEN}✨ System is READY for deployment! ✨${NC}"
  echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
  echo "Next steps:"
  echo "1. Review .env.local for all required tokens"
  echo "2. Run: npm run build"
  echo "3. Run: npm run test:e2e"
  echo "4. Deploy to Vercel"
  echo ""
  exit 0
else
  echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${RED}❌ Please fix the errors before deploying ❌${NC}"
  echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  exit 1
fi
