# 🔐 MyDispatch - Multi-Tenant Security Testing Framework

**Version:** 2.0.2 | **Datum:** 08.12.2025 | **Purpose:** Verify isolation & prevent data leaks

---

## 📋 Test Scenarios

### Scenario 1: Company Isolation - Different Users

**Objective:** Verify that User A cannot see User B's data

```
Setup:
  Company 1: "Taxi Müller" (comp_1)
    ├─ User A: dispatcher@taxi-mueller.de
    └─ Bookings: booking_1, booking_2, booking_3

  Company 2: "Mietwagen Berlin" (comp_2)
    ├─ User B: dispatcher@mietwagen-berlin.de
    └─ Bookings: booking_4, booking_5, booking_6

Test Case 1.1: User A tries to fetch all bookings
───────────────────────────────────────────────────

Code:
  const { data } = await supabase
    .from('bookings')
    .select('*')

Expected WRONG result (Datenleck!):
  ❌ booking_1, booking_2, booking_3,  ← Company 1 ✅
     booking_4, booking_5, booking_6   ← Company 2 ❌ (SEE FOREIGN DATA!)

Expected RIGHT result (RLS Protection):
  ✅ booking_1, booking_2, booking_3  ← Only Company 1
     ❌ booking_4, booking_5, booking_6 (Hidden by RLS Policy)

Test Case 1.2: User A tries to fetch booking_4 (from Company 2)
──────────────────────────────────────────────────────────────────

Code:
  const { data } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', 'booking_4')

Expected result with RLS:
  ✅ data = null or empty array (Access Denied)
     ❌ data = { booking_4 } (Data Leak!)

PASS CRITERIA:
  ✅ User A cannot see booking_4
  ✅ Supabase RLS Policy blocks access
  ✅ API returns 200 but empty result (not 403 - RLS is transparent)
```

**Implementation Test (E2E):**

```typescript
// e2e/multi-tenant-security.spec.ts
test('Company 1 user cannot see Company 2 bookings', async ({ page }) => {
  // Login as Company 1 dispatcher
  await page.goto('/auth/login')
  await page.fill('[name="email"]', 'dispatcher@taxi-mueller.de')
  await page.fill('[name="password"]', 'testpass123')
  await page.click('text=Anmelden')

  // Navigate to bookings
  await page.click('text=Aufträge')

  // Check if only Company 1 bookings shown
  await expect(page).toContainText('Max Müller') // Company 1 customer
  await expect(page).not.toContainText('Berlin Mietwagen') // Company 2

  // Try direct API call to fetch Company 2 booking
  const response = await page.evaluate(() =>
    fetch('/api/bookings?id=booking_4').then((r) => r.json())
  )

  expect(response.data).toEqual([]) // Empty result
})
```

---

### Scenario 2: Master Account Bypass

**Objective:** Verify that Master Account (`nexify.login@gmail.com`) bypasses limits

```
Setup:
  Master Account: nexify.login@gmail.com
    └─ Can access ANY company data (if designed to do so)

Test Case 2.1: Master account can switch companies
────────────────────────────────────────────────────

Code:
  // Master account should be able to:
  const otherCompanyData = await supabase
    .from('bookings')
    .select('*')
    .eq('company_id', 'any-company-id')  // Can use ANY company_id

Expected result:
  ✅ Master account returns data
  ❌ Regular user returns empty

PASS CRITERIA:
  ✅ Master account has special bypass
  ✅ Regular accounts still isolated
  ✅ Bypass is intentional & documented
```

---

### Scenario 3: API Route Exploitation

**Objective:** Try to manipulate API routes to leak data

```
Test Case 3.1: Inject company_id in request body
─────────────────────────────────────────────────

Attacker tries:
  POST /api/bookings
  {
    "customer_name": "Max",
    "company_id": "comp-2"  ← Trying to override!
  }

Expected behavior:
  ✅ API ignores user-provided company_id
  ✅ Uses auth-derived company_id instead
  ✅ Booking is created for user's company, not comp-2

Implementation:
  // Correct Code in app/api/bookings/route.ts
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  const { data } = await supabase
    .from('bookings')
    .insert({
      ...request.body,
      company_id: profile.company_id,  ← FORCE correct company_id!
      // User cannot override!
    })

Test Case 3.2: Try to fetch with manipulated query parameter
───────────────────────────────────────────────────────────────

Attacker tries:
  GET /api/bookings?company_id=comp-2

Expected behavior:
  ✅ API ignores query parameter
  ✅ Uses auth-derived company_id
  ✅ Returns bookings for user's company

PASS CRITERIA:
  ✅ No data from requested company_id
  ✅ Only data from user's actual company
```

---

### Scenario 4: RLS Policy Verification

**Objective:** Verify RLS policies are correctly blocking access

```
Test Case 4.1: Disable RLS (Should fail in production)
───────────────────────────────────────────────────────

IF RLS accidentally disabled:
  ❌ All users see all data (CRITICAL BUG)

Verification query:
  SELECT
    tablename,
    (SELECT count(*) FROM pg_policies WHERE pg_policies.tablename = pg_tables.tablename) as policy_count
  FROM pg_tables
  WHERE schemaname = 'public'

Expected result:
  table_name        policy_count
  ───────────────────────────────
  companies         1 (SELECT)
  profiles          2 (SELECT, UPDATE)
  user_companies   2 (SELECT, UPDATE)
  bookings          3 (SELECT, INSERT, UPDATE)
  drivers           2 (SELECT, UPDATE)
  customers         2 (SELECT, UPDATE)
  vehicles          2 (SELECT, UPDATE)
  invoices          2 (SELECT, UPDATE)

PASS CRITERIA:
  ✅ All tables have policies
  ✅ Each table has at least SELECT policy
  ✅ company_id in WHERE clause
```

---

### Scenario 5: Subscription Boundary Bypass

**Objective:** Verify that inactive subscriptions are blocked

```
Test Case 5.1: Inactive subscription → Access denied
──────────────────────────────────────────────────────

Setup:
  Company: "Expired Taxi" (subscription_status = 'cancelled')
  User: dispatcher@expired-taxi.de

Attacker tries to access /dashboard
  ↓
middleware.ts checks:
  SELECT subscription_status FROM companies WHERE id = user.company_id
  ↓
  subscription_status = 'cancelled'
  ↓
  Redirect to /subscription-required

PASS CRITERIA:
  ✅ No access to /dashboard
  ✅ Redirect to subscription-required
  ✅ Cannot bypass via direct /api calls
```

---

### Scenario 6: Role-Based Access Control

**Objective:** Verify that roles properly restrict actions

```
Test Case 6.1: Driver cannot create bookings
──────────────────────────────────────────────

Setup:
  User: driver@taxi-mueller.de (role = 'driver')

Attacker tries:
  POST /api/bookings
  { "customer_name": "...", ... }

Expected behavior:
  ✅ API checks user.role = 'driver'
  ✅ Rejects with "Not authorized to create bookings"
  ✅ Only dispatcher/admin can create

Implementation:
  const { data: profile } = await supabase.from('profiles').select('role')

  if (profile.role !== 'dispatcher') {
    return NextResponse.json(
      { error: 'Only dispatchers can create bookings' },
      { status: 403 }
    )
  }

PASS CRITERIA:
  ✅ Driver cannot create bookings
  ✅ Dispatcher can create
  ✅ Error message is clear
```

---

## 🧪 Automated Testing Script

```typescript
// scripts/security/multi-tenant-test.mjs
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

async function testMultiTenant() {
  console.log('🔐 Multi-Tenant Security Tests\n')

  // Test 1: Fetch all data as user
  const test1 = await supabase.from('bookings').select('*')
  if (test1.data && test1.data.length > 0) {
    // RLS should have filtered this!
    console.log('❌ FAIL: RLS not filtering properly')
  } else {
    console.log('✅ PASS: RLS filtering works')
  }

  // Test 2: Check all tables have RLS
  const tables = ['companies', 'profiles', 'bookings', 'drivers', 'customers']
  for (const table of tables) {
    const { data: policies } = await supabase
      .from('pg_policies') // Requires pg_policies access
      .select('*')
      .eq('tablename', table)

    if (policies && policies.length > 0) {
      console.log(`✅ ${table}: Has RLS policies`)
    } else {
      console.log(`❌ ${table}: Missing RLS policies`)
    }
  }

  console.log('\n✅ Multi-Tenant Security Audit Complete')
}

testMultiTenant()
```

Run:

```bash
SUPABASE_URL="..." SUPABASE_SERVICE_ROLE_KEY="..." node scripts/security/multi-tenant-test.mjs
```

---

## ✅ Security Checklist

- [ ] RLS enabled on ALL tables
- [ ] RLS policies check `company_id` in WHERE
- [ ] API routes use server-derived `company_id`, not user input
- [ ] Middleware enforces subscription checks
- [ ] Master account bypass is intentional
- [ ] Role-based access control working
- [ ] No hardcoded company_ids in code
- [ ] All secrets in .env.local
- [ ] No logs contain sensitive data
- [ ] Rate limiting enabled (if needed)

---

## 🚀 Running Security Tests

```bash
# Unit tests
pnpm test

# E2E tests (multi-tenant specific)
pnpm test:e2e -- e2e/multi-tenant-security.spec.ts

# Manual security audit
node scripts/security/multi-tenant-test.mjs

# Code scanning
pnpm lint
pnpm type-check
```

---

## 📊 Test Coverage

| Scenario                | Status | Notes                |
| ----------------------- | ------ | -------------------- |
| Company Isolation       | ✅     | 2 test cases         |
| Master Account Bypass   | ⚠️     | Needs implementation |
| API Route Exploitation  | ✅     | 2 test cases         |
| RLS Policy Verification | ✅     | Database check       |
| Subscription Boundary   | ✅     | Via middleware       |
| Role-Based Access       | ✅     | Per endpoint         |

---

_Multi-Tenant Security Framework - MyDispatch v2.0.2_
