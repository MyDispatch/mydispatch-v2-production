#!/bin/bash

set -e

echo "🚀 MyDispatch Development Environment - Initialization"
echo "======================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Install pnpm globally
echo -e "${BLUE}[1/7] Installing pnpm package manager...${NC}"
npm install -g pnpm@latest
pnpm --version

# Step 2: Install dependencies
echo -e "${BLUE}[2/7] Installing project dependencies...${NC}"
pnpm install --frozen-lockfile

# Step 3: Create .env.local if not exists
echo -e "${BLUE}[3/7] Setting up environment variables...${NC}"
if [ ! -f .env.local ]; then
  echo "Creating .env.local from .env.example..."
  if [ -f .env.example ]; then
    cp .env.example .env.local
    echo -e "${YELLOW}⚠️  Please update .env.local with your credentials${NC}"
  else
    touch .env.local
    echo -e "${YELLOW}⚠️  Created empty .env.local${NC}"
  fi
fi

# Step 4: Run linting
echo -e "${BLUE}[4/7] Running ESLint validation...${NC}"
pnpm lint 2>/dev/null || echo -e "${YELLOW}⚠️  Fix linting issues before committing${NC}"

# Step 5: Type checking
echo -e "${BLUE}[5/7] Running TypeScript type-check...${NC}"
pnpm type-check 2>/dev/null || echo -e "${YELLOW}⚠️  Fix type errors${NC}"

# Step 6: Verify Build
echo -e "${BLUE}[6/7] Verifying Next.js build...${NC}"
pnpm build --lint 2>/dev/null || echo -e "${YELLOW}⚠️  Build issues detected${NC}"

# Step 7: Summary
echo ""
echo -e "${GREEN}✅ Development environment initialized successfully!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Update .env.local with your Supabase and Stripe keys"
echo "2. Start the development server: ${GREEN}pnpm dev${NC}"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo -e "${BLUE}Useful commands:${NC}"
echo "  pnpm dev           - Start development server"
echo "  pnpm lint --fix    - Fix linting issues"
echo "  pnpm type-check    - Check TypeScript types"
echo "  pnpm test:e2e      - Run Playwright tests"
echo "  pnpm quality:check - Full quality checks"
echo ""
echo -e "${YELLOW}Documentation:${NC}"
echo "  Read: MASTER_AGENT_PROMPT.md"
echo "  Read: .github/copilot-instructions.md"
echo "  Read: docs/AI_AGENT_MANDATORY_CONTEXT.md"
echo ""
