# 🔐 GitHub Secrets Setup Guide

**Repository:** MyDispatch/mydispatch-v2-production
**Created:** 09.12.2025
**Status:** ⚠️ REQUIRED FOR CI/CD

---

## 📋 Required Secrets

### 1. Supabase Configuration

```
NEXT_PUBLIC_SUPABASE_URL
Value: https://ykfufejycdgwonrlbhzn.supabase.co
Used by: All workflows (build, test, deploy)
```

```
NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: [Get from Supabase Dashboard → Settings → API]
Used by: Authentication & API calls
```

### 2. HuggingFace API

```
HUGGINGFACE_API_KEY
Value: [From HuggingFace Account Settings → Access Tokens]
Used by: AI model inference
```

### 3. Stripe Integration

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
Value: pk_live_... or pk_test_...
Used by: Payment processing
```

```
STRIPE_SECRET_KEY
Value: sk_live_... or sk_test_...
Used by: Server-side payment operations
```

### 4. Vercel Deployment

```
VERCEL_TOKEN
Value: [From Vercel Account → Settings → Tokens]
Used by: Auto-deployment workflows
```

```
VERCEL_ORG_ID
Value: [From Vercel Project Settings]
Used by: Organization identification
```

```
VERCEL_PROJECT_ID
Value: [From Vercel Project Settings]
Used by: Project identification
```

### 5. Google Gemini AI

```
GEMINI_API_KEY
Value: AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs
Used by: AI chat & code generation
```

---

## 🛠️ Setup Instructions

### Option 1: GitHub Web UI

1. Navigate to: https://github.com/MyDispatch/mydispatch-v2-production/settings/secrets/actions
2. Click **"New repository secret"**
3. Enter:
   - **Name:** `NEXT_PUBLIC_SUPABASE_URL`
   - **Value:** `https://ykfufejycdgwonrlbhzn.supabase.co`
4. Click **"Add secret"**
5. Repeat for all secrets above

### Option 2: GitHub CLI

```bash
# Login first
gh auth login

# Add secrets
gh secret set NEXT_PUBLIC_SUPABASE_URL -b "https://ykfufejycdgwonrlbhzn.supabase.co"
gh secret set NEXT_PUBLIC_SUPABASE_ANON_KEY -b "YOUR_ANON_KEY"
gh secret set HUGGINGFACE_API_KEY -b "YOUR_HF_KEY"
gh secret set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY -b "YOUR_STRIPE_PK"
gh secret set STRIPE_SECRET_KEY -b "YOUR_STRIPE_SK"
gh secret set VERCEL_TOKEN -b "YOUR_VERCEL_TOKEN"
gh secret set VERCEL_ORG_ID -b "YOUR_ORG_ID"
gh secret set VERCEL_PROJECT_ID -b "YOUR_PROJECT_ID"
gh secret set GEMINI_API_KEY -b "AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs"
```

### Option 3: PowerShell Script

```powershell
# Save this as setup-secrets.ps1
$secrets = @{
    "NEXT_PUBLIC_SUPABASE_URL" = "https://ykfufejycdgwonrlbhzn.supabase.co"
    "NEXT_PUBLIC_SUPABASE_ANON_KEY" = "YOUR_ANON_KEY"
    "HUGGINGFACE_API_KEY" = "YOUR_HF_KEY"
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" = "YOUR_STRIPE_PK"
    "STRIPE_SECRET_KEY" = "YOUR_STRIPE_SK"
    "VERCEL_TOKEN" = "YOUR_VERCEL_TOKEN"
    "VERCEL_ORG_ID" = "YOUR_ORG_ID"
    "VERCEL_PROJECT_ID" = "YOUR_PROJECT_ID"
    "GEMINI_API_KEY" = "AIzaSyCjIG7rwIFKrY0M5E0Tig_SVdfl1E1TlEs"
}

foreach ($secret in $secrets.GetEnumerator()) {
    gh secret set $secret.Key -b $secret.Value
    Write-Host "✅ Added: $($secret.Key)" -ForegroundColor Green
}
```

---

## 🔍 Verification

### Check Secrets Are Set

```bash
gh secret list
```

Expected output:

```
GEMINI_API_KEY               Updated 2025-12-09
HUGGINGFACE_API_KEY          Updated 2025-12-09
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY Updated 2025-12-09
NEXT_PUBLIC_SUPABASE_ANON_KEY Updated 2025-12-09
NEXT_PUBLIC_SUPABASE_URL     Updated 2025-12-09
STRIPE_SECRET_KEY            Updated 2025-12-09
VERCEL_ORG_ID                Updated 2025-12-09
VERCEL_PROJECT_ID            Updated 2025-12-09
VERCEL_TOKEN                 Updated 2025-12-09
```

### Test CI/CD Pipeline

1. Make a small change (e.g., update README.md)
2. Commit & push to `main`
3. Check Actions tab: https://github.com/MyDispatch/mydispatch-v2-production/actions
4. Verify all jobs pass ✅

---

## 🚨 Security Best Practices

1. **Never commit secrets** to repository (even in .env files)
2. **Rotate keys regularly** (every 90 days recommended)
3. **Use separate keys** for development vs. production
4. **Audit secret access** in GitHub settings
5. **Delete unused secrets** immediately

---

## 📊 Affected Workflows

These workflows will fail without secrets:

- `.github/workflows/ci-cd.yml` (Build & Test)
- `.github/workflows/production-deploy.yml` (Deployment)
- `.github/workflows/deployment-pipeline.yml` (Full Pipeline)
- `.github/workflows/auto-fix.yml` (Auto-fixes)
- `.github/workflows/pr-review-autofix.yml` (PR checks)

**Current Status:** ⚠️ Workflows may fail until secrets are configured

---

## 🔗 References

- **Supabase API Keys:** https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/settings/api
- **HuggingFace Tokens:** https://huggingface.co/settings/tokens
- **Stripe API Keys:** https://dashboard.stripe.com/apikeys
- **Vercel Tokens:** https://vercel.com/account/tokens
- **GitHub Secrets:** https://docs.github.com/en/actions/security-guides/encrypted-secrets

---

## ✅ Action Items

- [ ] Set all 9 required secrets in GitHub
- [ ] Verify secrets are configured (run `gh secret list`)
- [ ] Test CI/CD pipeline with a test commit
- [ ] Document secret rotation schedule
- [ ] Set up secret expiration reminders

**Priority:** 🔴 HIGH - Required for production CI/CD
**Estimated Time:** 15 minutes
**Blocker:** No (Vercel auto-deploy works, but GitHub Actions will fail)
