# GitHub Secrets Setup Guide

**Status**: 🔴 REQUIRED FOR CI/CD
**Created**: Session 15
**Purpose**: Configure GitHub Secrets for CI/CD pipeline

---

## 📋 Required Secrets (11 total)

### 🔐 Public Secrets (Safe to share)

These are public API endpoints and IDs.

```
1. NEXT_PUBLIC_SUPABASE_URL
   - Purpose: Supabase API endpoint
   - Source: Supabase Project Settings
   - Value: https://ykfufejycdgwonrlbhzn.supabase.co
   - Safe: YES (public)

2. NEXT_PUBLIC_SUPABASE_ANON_KEY
   - Purpose: Supabase anonymous key
   - Source: Supabase Project Settings > API
   - Safe: YES (public, read-only)

3. VERCEL_ORG_ID
   - Purpose: Vercel organization ID
   - Source: vercel.com/account/settings
   - Value: Get from Vercel dashboard
   - Safe: YES (public)

4. VERCEL_PROJECT_ID
   - Purpose: Vercel project ID
   - Source: vercel.com/mydispatch
   - Value: Get from project settings
   - Safe: YES (public)
```

### 🔐 Secret Keys (Keep confidential)

These require secure storage.

```
5. SUPABASE_SERVICE_ROLE_KEY
   - Purpose: Supabase admin key (database access)
   - Source: Supabase Project Settings > API
   - Safe: NO (admin access - keep secret)
   - Where: Supabase Dashboard > Settings > API Keys

6. VERCEL_TOKEN
   - Purpose: Vercel deployment authentication
   - Source: vercel.com/account/tokens
   - Safe: NO (authentication - keep secret)
   - How to get: Create new token in Vercel dashboard

7. HUGGINGFACE_API_KEY
   - Purpose: AI/ML model access
   - Source: huggingface.co/settings/tokens
   - Safe: NO (keep secret)
   - How to get: Create token on Hugging Face

8. STRIPE_SECRET_KEY
   - Purpose: Stripe payment processing
   - Source: dashboard.stripe.com > Developers > API Keys
   - Safe: NO (admin access - keep secret)
   - Key type: Secret Key (starts with sk_test_)

9. STRIPE_WEBHOOK_SECRET
   - Purpose: Webhook signature verification
   - Source: dashboard.stripe.com > Webhooks
   - Safe: NO (keep secret)
   - Create endpoint: /api/billing/webhook

10. DATABASE_URL (Optional - for Edge Functions)
    - Purpose: Direct PostgreSQL connection
    - Source: Supabase Project > Database Settings
    - Safe: NO (keep secret)

11. JWT_SECRET (Optional - for Edge Functions)
    - Purpose: JWT token signing
    - Source: Create secure random value
    - Safe: NO (keep secret)
    - Generate: openssl rand -base64 32
```

---

## 🔧 Step-by-Step Setup

### Step 1: GitHub Repository Settings

1. Navigate to: **GitHub** → **Your Repo** → **Settings** → **Secrets and variables** → **Actions**
2. You should see "New repository secret" button

### Step 2: Add Each Secret

For each secret below:

1. Click "New repository secret"
2. Enter Name (e.g., `NEXT_PUBLIC_SUPABASE_URL`)
3. Paste Value
4. Click "Add secret"

### Step 3: Detailed Instructions

#### Secret 1: NEXT_PUBLIC_SUPABASE_URL

```
1. Go to Supabase: https://supabase.com/dashboard
2. Select Project: ykfufejycdgwonrlbhzn
3. Click "Settings" → "API"
4. Copy "Project URL"
5. GitHub Secret Name: NEXT_PUBLIC_SUPABASE_URL
6. Value: https://ykfufejycdgwonrlbhzn.supabase.co
```

#### Secret 2: NEXT_PUBLIC_SUPABASE_ANON_KEY

```
1. Supabase Dashboard: https://supabase.com/dashboard
2. Select Project: ykfufejycdgwonrlbhzn
3. Click "Settings" → "API"
4. Copy "anon public" key (labeled as "anon key")
5. GitHub Secret Name: NEXT_PUBLIC_SUPABASE_ANON_KEY
6. Value: [paste from Supabase]
```

#### Secret 3: SUPABASE_SERVICE_ROLE_KEY

```
1. Supabase Dashboard: https://supabase.com/dashboard
2. Select Project: ykfufejycdgwonrlbhzn
3. Click "Settings" → "API"
4. Copy "service_role" key (KEEP SECRET - admin access)
5. GitHub Secret Name: SUPABASE_SERVICE_ROLE_KEY
6. Value: [paste from Supabase]
```

#### Secret 4: VERCEL_ORG_ID

```
1. Go to Vercel: https://vercel.com/dashboard
2. Click "Settings" → "Team Settings"
3. Copy "Team ID"
4. GitHub Secret Name: VERCEL_ORG_ID
5. Value: [team ID from Vercel]
```

#### Secret 5: VERCEL_PROJECT_ID

```
1. Vercel Dashboard: https://vercel.com/dashboard
2. Select "MyDispatch" project
3. Click "Settings"
4. Copy "Project ID"
5. GitHub Secret Name: VERCEL_PROJECT_ID
6. Value: [project ID from Vercel]
```

#### Secret 6: VERCEL_TOKEN

```
1. Vercel Account: https://vercel.com/account/tokens
2. Click "Create Token"
3. Name: "GitHub Actions"
4. Expiration: "No Expiration"
5. Click "Create"
6. Copy token (only shown once!)
7. GitHub Secret Name: VERCEL_TOKEN
8. Value: [token from Vercel]
```

#### Secret 7: HUGGINGFACE_API_KEY

```
1. Hugging Face: https://huggingface.co/settings/tokens
2. Click "New token"
3. Name: "MyDispatch CI"
4. Type: "read" (or "write" if needed)
5. Click "Generate token"
6. GitHub Secret Name: HUGGINGFACE_API_KEY
7. Value: [token from Hugging Face]
```

#### Secret 8: STRIPE_SECRET_KEY

```
1. Stripe Dashboard: https://dashboard.stripe.com
2. Click "Developers" → "API keys"
3. Under "Secret key", click "Reveal test key"
4. Copy the key (starts with sk_test_)
5. GitHub Secret Name: STRIPE_SECRET_KEY
6. Value: [secret key from Stripe]
```

#### Secret 9: STRIPE_WEBHOOK_SECRET

```
1. Stripe Dashboard: https://dashboard.stripe.com
2. Click "Developers" → "Webhooks"
3. Click "Add endpoint"
4. Endpoint URL: https://your-domain/api/billing/webhook
5. Events: subscription_updated, checkout.session.completed
6. Copy "Signing secret" (revealed after creation)
7. GitHub Secret Name: STRIPE_WEBHOOK_SECRET
8. Value: [webhook secret from Stripe]
```

#### Secret 10: DATABASE_URL (Optional)

```
1. Supabase Dashboard: https://supabase.com/dashboard
2. Select Project: ykfufejycdgwonrlbhzn
3. Click "Settings" → "Database"
4. Copy connection string (URI tab)
5. GitHub Secret Name: DATABASE_URL
6. Value: [connection string from Supabase]
```

#### Secret 11: JWT_SECRET (Optional)

```
1. Generate random secret:
   openssl rand -base64 32
2. GitHub Secret Name: JWT_SECRET
3. Value: [generated random value]
```

---

## ✅ Verification Checklist

After adding all secrets, verify:

- [ ] All 11 secrets added to GitHub
- [ ] No typos in secret names
- [ ] Secret values are correct (copy-paste carefully)
- [ ] No quotes or spaces in values
- [ ] Private keys are marked as private
- [ ] Secrets are available to all branches (default)

To verify:

1. Go to GitHub Repo → Settings → Secrets
2. You should see all 11 secrets listed (values masked)
3. Try running workflow manually or push a commit

---

## 🚀 Testing CI/CD

### Test 1: Manual Trigger

```
1. GitHub → Actions → Select workflow (e.g., "CI/CD")
2. Click "Run workflow" → "Run workflow"
3. Monitor execution
4. Check for errors
```

### Test 2: On Next Push

```
1. Make a small change (e.g., fix comment)
2. Commit: git add . && git commit -m "test: verify secrets"
3. Push: git push
4. GitHub → Actions → Monitor workflow
5. Check if all steps pass
```

### Test 3: Deployment

```
1. If CI/CD passes, automatic deployment to Vercel
2. Vercel Dashboard → Deployments
3. Check if deployment succeeded
4. Visit https://my-dispatch.de (or preview URL)
```

---

## 🔍 Troubleshooting

### Issue: "Context access might be invalid"

**Cause**: Secret not properly set
**Solution**:

1. Check secret name spelling (case-sensitive)
2. Verify secret exists in GitHub
3. Redeploy workflow

### Issue: "Authentication failed"

**Cause**: Secret value is incorrect
**Solution**:

1. Delete secret
2. Re-copy value from source
3. Verify no extra spaces/quotes
4. Resave secret

### Issue: "Workflow not triggering"

**Cause**: Secrets not yet applied
**Solution**:

1. Wait 1-2 minutes for secrets to sync
2. Manually trigger workflow
3. Try pushing new commit

### Issue: "Token expired"

**Cause**: VERCEL_TOKEN or other token is invalid
**Solution**:

1. Generate new token
2. Update secret in GitHub
3. Re-run workflow

---

## 📝 Post-Setup

### Update Deployment Pipeline

1. Commit this guide: `git add GITHUB_SECRETS_SETUP.md && git commit -m "docs: add secrets setup guide"`
2. Push: `git push`
3. GitHub Actions should auto-trigger

### Monitor First Deployment

1. GitHub → Actions → Latest workflow
2. All steps should be ✅ GREEN
3. Vercel should deploy automatically
4. Production update in 2-3 minutes

### Ongoing Maintenance

- Review secrets quarterly
- Rotate tokens annually
- Monitor failed deployments
- Keep documentation updated

---

## 🔐 Security Best Practices

✅ **DO:**

- Store secrets only in GitHub Actions
- Rotate tokens regularly
- Use least-privilege access
- Monitor failed auth attempts
- Keep secrets out of code/git

❌ **DON'T:**

- Hardcode secrets in files
- Share secret values via email/chat
- Commit secrets to repository
- Use same token across environments
- Leave tokens with infinite expiration

---

## 📞 Support

**Questions about specific secrets?**

- Supabase Secrets: https://supabase.com/docs
- Vercel Secrets: https://vercel.com/docs
- Stripe Secrets: https://stripe.com/docs
- GitHub Secrets: https://docs.github.com/actions

**Need help?**

- Check GitHub Actions logs for detailed errors
- Review workflow YAML in `.github/workflows/`
- Test with dry-run before production

---

**Status**: 🟡 MANUAL SETUP REQUIRED
**Time to Complete**: 20-30 minutes
**Impact**: Enables full CI/CD pipeline
**Date Created**: Session 15
