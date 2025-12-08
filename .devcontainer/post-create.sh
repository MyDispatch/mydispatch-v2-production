#!/bin/bash
set -e

echo "🚀 MyDispatch Development Setup"

# 1. Install pnpm globally
echo "📦 Installing pnpm..."
npm install -g pnpm

# 2. Install dependencies
echo "📥 Installing project dependencies..."
pnpm install --frozen-lockfile

# 3. Setup Supabase CLI
echo "🔧 Installing Supabase CLI..."
npm install -g @supabase/cli

# 4. Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local template..."
    cp .env.example .env.local 2>/dev/null || cat > .env.local << 'EOF'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=sk_test_
STRIPE_WEBHOOK_SECRET=whsec_
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_

# Optional: OpenAI
OPENAI_API_KEY=

# Optional: Hugging Face
HUGGINGFACE_API_KEY=
EOF
    echo "⚠️  Please update .env.local with actual secrets"
fi

# 5. Generate TypeScript types
echo "🔄 Generating Supabase TypeScript types..."
pnpm supabase gen types typescript --local > /dev/null 2>&1 || echo "⚠️  Supabase local not available yet"

# 6. Run TypeScript check
echo "✅ Running TypeScript check..."
pnpm type-check || echo "⚠️  TypeScript errors (see above)"

# 7. Run ESLint
echo "🔍 Running ESLint..."
pnpm lint --max-warnings 10 || echo "⚠️  Linting issues (see above)"

# 8. Setup Git hooks (pre-commit)
echo "🪝 Setting up Git hooks..."
cat > .git/hooks/pre-commit << 'EOFHOOK'
#!/bin/bash
pnpm lint --staged
EOFHOOK
chmod +x .git/hooks/pre-commit

echo ""
echo "✨ MyDispatch Development Setup Complete!"
echo ""
echo "📚 Next Steps:"
echo "  1. Update .env.local with your Supabase & Stripe keys"
echo "  2. Run: pnpm dev"
echo "  3. Open: http://localhost:3000"
echo ""
echo "📖 Documentation:"
echo "  - .github/copilot-instructions.md (Quick Reference)"
echo "  - docs/DEPENDENCY_MAPPING.md (Understanding System)"
echo "  - docs/BUILD_TEST_DEPLOY.md (Development Guide)"
echo ""
