
## Pre-Deployment Checklist

### 1. Code Review
- [ ] All changes reviewed and approved
- [ ] No console.log statements left in production code
- [ ] No hardcoded secrets or credentials
- [ ] TypeScript strict mode passing

### 2. Database
- [ ] RLS policies deployed: `supabase db push --remote`
- [ ] Backup created
- [ ] Migration tested in staging
- [ ] Rollback plan defined

### 3. Secrets & Configuration
- [ ] All environment variables set in Vercel
- [ ] Stripe webhook configured
- [ ] GitHub Actions secrets configured
- [ ] API keys rotated

### 4. Monitoring
- [ ] Error tracking enabled (Sentry/similar)
- [ ] Performance monitoring active
- [ ] Alerts configured
- [ ] Dashboard setup

### 5. Testing
- [ ] Multi-tenant isolation verified
- [ ] Stripe payment flow tested
- [ ] WebRTC calls tested
- [ ] Mobile responsiveness verified

### 6. Deployment
- [ ] Create release branch from main
- [ ] Build passes all checks
- [ ] Deploy to preview environment
- [ ] Run smoke tests
- [ ] Deploy to production
- [ ] Verify deployment

### Post-Deployment
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify all features working
- [ ] Document any issues
- [ ] Prepare release notes

## Rollback Procedure
If critical issue found:
1. `git revert <commit-hash>`
2. `git push origin main`
3. Vercel auto-deploys to production
4. Supabase can rollback migrations

## Support Contacts
- Backend: Supabase Dashboard
- Deployment: Vercel Dashboard
- Code: GitHub Actions logs
- Monitoring: Error tracking dashboard
