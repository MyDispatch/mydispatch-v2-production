# 🔐 JWT Keys - Quick Reference

**MyDispatch Projekt:** ykfufejycdgwonrlbhzn
**Region:** Frankfurt (eu-central-1)
**Updated:** 09.12.2025

---

## 📋 Current Status

| Key Aspect            | Value                 | Status                     |
| --------------------- | --------------------- | -------------------------- |
| **Current Algorithm** | HS256 (Legacy)        | 🔴 Being phased out        |
| **Standby Algorithm** | ES256 (ECC P-256)     | 🟢 Ready                   |
| **Access Token TTL**  | 3600 seconds (1 hour) | ✅ Optimal                 |
| **Migration Status**  | Planned               | 📅 See Dashboard Checklist |

---

## 🔑 Key IDs (für Supabase Dashboard)

### Current Key (Legacy HS256)

```
ID: d2e565e5-f70a-4236-aa76-0f9464c07972
Algorithm: HS256
Status: Scheduled for retirement
```

### Standby Key (ECC P-256) - READY FOR ACTIVATION

```
ID: cfd5bd70-8dfa-4f30-ae4a-23f589124cfb
Algorithm: ES256
Status: 🟢 Ready to activate
```

---

## 🚀 3-Step Migration (Manual Execution)

### Step 1️⃣ - ACTIVATE ECC Key (Now)

```
Dashboard: Auth → JWT Auth → Token Signing
Action: Click "Activate" on ECC P-256 (cfd5bd70-...)
```

### Step 2️⃣ - WAIT 24-48 Hours

```
Why: Let old HS256 tokens expire naturally
Monitor: Settings → Logs (filter: Auth)
Expected: No "Invalid JWT signature" errors
```

### Step 3️⃣ - REVOKE HS256 Key

```
Dashboard: Auth → JWT Auth → Token Signing
Action: Click "Revoke" on Legacy HS256 (d2e565e5-...)
Result: ECC only, maximum security ✅
```

---

## 📖 Environment Variables

```bash
# Current (HS256-based)
NEXT_PUBLIC_SUPABASE_URL=https://ykfufejycdgwonrlbhzn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...  (JWT)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...      (JWT)

# Future (Optional - New API Keys)
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
# SUPABASE_SECRET_KEY=sb_secret_...
```

**No code changes needed** - both formats work seamlessly!

---

## ✅ Verification Checklist

### After Step 1 (Activation)

- [ ] Dashboard shows ECC as Current Key
- [ ] Logs show no auth errors
- [ ] All features work normally
- [ ] Stripe payments process
- [ ] Real-time subscriptions active

### After Step 3 (Revoke)

- [ ] Dashboard shows ONLY ECC key
- [ ] No Legacy HS256 visible
- [ ] New tokens use ES256 algorithm
- [ ] Old tokens still work (for ~1 hour)
- [ ] No sudden user logouts

---

## 🔍 JWT Header Inspection

**Old Token (HS256):**

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**New Token (ES256):**

```json
{
  "alg": "ES256",
  "typ": "JWT"
}
```

To inspect: Paste JWT at https://jwt.io

---

## 🔒 Security Benefits

| Aspect              | HS256 (Legacy)  | ES256 (ECC P-256)       |
| ------------------- | --------------- | ----------------------- |
| Type                | Symmetric       | Asymmetric              |
| Security Level      | Good (2000s)    | Excellent (modern)      |
| Shared Secret       | Yes (risk)      | No (safer)              |
| Performance         | Very fast       | Fast (minimal overhead) |
| Future-proof        | No (deprecated) | Yes (recommended)       |
| Rotation Complexity | Hard            | Easy                    |

---

## 📚 Documentation

| Document                | Purpose                          | Link                                                |
| ----------------------- | -------------------------------- | --------------------------------------------------- |
| **JWT Migration Guide** | Detailed step-by-step            | `docs/JWT_KEYS_MIGRATION_GUIDE.md`                  |
| **Dashboard Checklist** | Point-by-point dashboard actions | `docs/JWT_KEYS_DASHBOARD_CHECKLIST.md`              |
| **JWT Config**          | TypeScript configuration file    | `config/supabase-jwt-config.ts`                     |
| **Supabase Docs**       | Official documentation           | https://supabase.com/docs/learn/auth-deep-dive/jwts |

---

## ⏰ Timeline

```
Today (09.12.2025)
├─ Read this Quick Reference
├─ Review JWT_KEYS_MIGRATION_GUIDE.md
└─ Prepare dashboard

Day 1: Activate ECC Key
├─ Follow Dashboard Checklist Step 1
├─ Monitor logs
└─ Test all features

Days 2-3: Wait Period
├─ Monitor for auth errors
├─ Ensure natural token expiration
└─ Keep team updated

Day 3: Revoke HS256 Key
├─ Follow Dashboard Checklist Step 3
├─ Verify ECC-only status
└─ Complete migration ✅
```

---

## 🆘 Quick Troubleshooting

| Issue                          | Solution                                    | Docs                |
| ------------------------------ | ------------------------------------------- | ------------------- |
| Can't find keys in dashboard   | Go to Auth → JWT Auth → Token Signing       | Dashboard Checklist |
| "Invalid JWT signature" errors | Wait 24h for tokens to expire naturally     | JWT Migration Guide |
| Want to rollback?              | Re-activate HS256 (only during wait period) | JWT Migration Guide |
| Forgot which key is which?     | Current = d2e565..., Standby = cfd5bd...    | This page           |

---

## 📞 When to Contact Support

- ❌ Revoke failed and can't undo
- ❌ Massive auth errors after activation
- ❌ Uncertain about next steps

**Supabase Support:** https://supabase.com/docs/guides/resources/support

---

**Version:** 1.0.0 | **Status:** 🟢 Ready | **Maintainer:** MyDispatch Team
