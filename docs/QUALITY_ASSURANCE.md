# ✅ QUALITY ASSURANCE & CODE STANDARDS

**Version:** 1.0.0 | **Datum:** 08.12.2025 | **Status:** ✅ AKTIV

---

## 🎯 Quality Gates (Gatekeeper für jeden Merge)

### Gate 1: TypeScript Strict Mode ✅

```bash
pnpm type-check
```

**Kriterium:** KEINE Type-Errors

- `strict: true` in tsconfig.json
- Keine `any` Typen
- Alle return types explizit

**Autofix:** `pnpm type-check --fix` (wo möglich)

---

### Gate 2: ESLint & Formatting ✅

```bash
pnpm lint
pnpm lint --fix
```

**Kriterien:**

- ✅ Keine ESLint Errors
- ✅ Konsistentes Formatting (Prettier)
- ✅ Imports alphabetisch sortiert
- ✅ Keine unused variables

**Auto-Fix:**

```bash
pnpm lint --fix  # Fixt die meisten Fehler
```

---

### Gate 3: Build Success ✅

```bash
pnpm build
```

**Kriterien:**

- ✅ Build erfolgreich ohne Warnings
- ✅ Keine NextJS Build-Fehler
- ✅ Static Analysis erfolgreich
- ✅ Output: `.next` folder

**Lokale Simulation:**

```bash
# Full build + start
pnpm build
pnpm start
# http://localhost:3000
```

---

### Gate 4: E2E Tests ✅

```bash
pnpm test:e2e
```

**Kriterien:**

- ✅ Auth Flow Test: Alle Portale können loggen
- ✅ Booking Flow Test: Erstellen/Ändern/Löschen
- ✅ Dashboard Test: Load ohne Fehler
- ✅ Team Management Test: Invite flow

**Lokale Vorschau:**

```bash
pnpm test:e2e:ui  # Interactive mode
```

---

### Gate 5: Security Scanning ✅

```bash
pnpm audit
```

**Kriterien:**

- ✅ Keine CRITICAL Vulnerabilities
- ✅ Keine Secrets im Code
- ✅ Keine hardcoded API Keys
- ✅ CORS korrekt konfiguriert

**Details:**

```bash
pnpm audit --audit-level=high
```

---

### Gate 6: Performance Check ✅

**Lighthouse Scores (Target):**

- Performance: ≥ 90
- Accessibility: ≥ 95
- Best Practices: ≥ 90
- SEO: ≥ 100

**Lokal testen:**

```bash
pnpm build && pnpm start
# → Open DevTools → Lighthouse
```

---

## 📋 Code Standards

### TypeScript Standards

```typescript
// ✅ CORRECT
interface User {
  id: string
  email: string
  company_id: string
}

const user: User = {
  id: '123',
  email: 'test@example.com',
  company_id: 'company-123',
}

// ❌ WRONG
const user: any = {
  /* ... */
}
const user = {
  /* ... */
} // implicit any
```

### Import Standards

```typescript
// ✅ CORRECT - Alphabetical, grouped
import { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'

// ❌ WRONG
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { ReactNode } from 'react' // Not sorted!
```

### Component Standards

```typescript
// ✅ CORRECT - Server Component
export const dynamic = 'force-dynamic'

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  return <div>Content</div>
}

// ❌ WRONG - No force-dynamic
export default async function Page() {
  // ...
}

// ✅ CORRECT - Client Component
;('use client')

export function MyComponent() {
  const [state, setState] = useState(null)
  return <div>{state}</div>
}

// ❌ WRONG - Server code in client component
;('use client')

const supabase = await createClient() // ERROR!
```

### API Route Standards

```typescript
// ✅ CORRECT - Full validation
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // 1. Auth
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // 2. Company-ID
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('user_id', user.id)
      .single()
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })

    // 3. Subscription
    const allowed = await checkSubscriptionLimit(profile.company_id, 'bookings', count)
    if (!allowed) return NextResponse.json({ error: 'Limit reached' }, { status: 403 })

    // 4. Query with company_id filter
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('company_id', profile.company_id) // WICHTIG!

    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// ❌ WRONG - No company_id filter!
export async function POST(request: NextRequest) {
  const { data } = await supabase.from('bookings').select('*') // DATENLECK!
  return NextResponse.json({ data })
}
```

### Error Handling Standards

```typescript
// ✅ CORRECT - Meaningful errors
try {
  const result = await risky()
  if (!result) throw new Error('Result is null')
  return result
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error'
  console.error('Context:', { error: message, userId, operation: 'booking-create' })
  return NextResponse.json(
    { error: 'Failed to create booking' },  // No internal details!
    { status: 500 }
  )
}

// ❌ WRONG - Exposing internal details
} catch (error) {
  return NextResponse.json(
    { error: `Database error: ${error.message}` },  // SECURITY RISK!
    { status: 500 }
  )
}
```

### Comment Standards

```typescript
// ✅ CORRECT - Meaningful comments
/**
 * Fetches bookings for the current user's company.
 * DEPENDENCIES:
 * - lib/supabase/server.ts
 * - types/database.ts
 *
 * @param companyId - Company to filter by (REQUIRED for multi-tenant)
 * @returns Array of bookings filtered by company_id
 */
export async function getCompanyBookings(companyId: string) {
  // Implementation
}

// ❌ WRONG - Unhelpful comments
// Get the bookings
function getBookings() {
  // Loop through data
  for (let i = 0; i < data.length; i++) {
    // Do stuff
  }
}
```

---

## 🧪 Testing Standards

### E2E Test Template

```typescript
import { test, expect } from '@playwright/test'

test.describe('Bookings Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/auth/login')
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password')
    await page.click('[data-testid="login-button"]')
    await page.waitForURL('/dashboard')
  })

  test('should create booking', async ({ page }) => {
    await page.goto('/auftraege')
    await page.click('[data-testid="create-booking-button"]')

    // Fill form
    await page.fill('[data-testid="customer-email"]', 'customer@example.com')
    await page.fill('[data-testid="origin"]', 'Berlin')
    await page.fill('[data-testid="destination"]', 'München')

    // Submit
    await page.click('[data-testid="submit-button"]')

    // Verify
    await expect(page).toHaveURL('/auftraege/*')
    await expect(page.locator('text=Buchung erstellt')).toBeVisible()
  })

  test('should filter by status', async ({ page }) => {
    await page.goto('/auftraege')

    // Filter
    await page.selectOption('[data-testid="status-filter"]', 'completed')

    // Verify only completed bookings shown
    const rows = await page.locator('[data-testid="booking-row"]').all()
    for (const row of rows) {
      const status = await row.locator('[data-testid="status"]').textContent()
      expect(status).toBe('Abgeschlossen')
    }
  })
})
```

---

## 🔐 Security Standards

### Multi-Tenant Validation

```typescript
// ✅ CORRECT - Always validate company_id
async function getBooking(id: string, userCompanyId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', id)
    .eq('company_id', userCompanyId) // BOTH filters!
    .single()

  if (!data) throw new Error('Booking not found or access denied')
  return data
}

// ❌ WRONG - Missing company_id check
async function getBooking(id: string) {
  const { data } = await supabase.from('bookings').select('*').eq('id', id).single() // What if user accesses another company's booking?
  return data
}
```

### Secrets Management

```typescript
// ✅ CORRECT - Environment variables
const stripeKey = process.env.STRIPE_SECRET_KEY
if (!stripeKey) throw new Error('Missing STRIPE_SECRET_KEY')

const stripe = new Stripe(stripeKey)

// ❌ WRONG - Hardcoded secrets
const stripe = new Stripe('sk_live_51RxQ0jLX5M8TT990YlRPctFy') // EXPOSED!
```

### Input Validation

```typescript
// ✅ CORRECT - Validate all inputs
import { z } from 'zod'

const bookingSchema = z.object({
  customer_email: z.string().email(),
  origin: z.string().min(2),
  destination: z.string().min(2),
})

export async function POST(request: NextRequest) {
  const payload = await request.json()
  const validated = bookingSchema.parse(payload) // Throws if invalid
  // Use validated data
}

// ❌ WRONG - No validation
export async function POST(request: NextRequest) {
  const { customer_email, origin, destination } = await request.json()
  // What if customer_email is not a valid email?
  // What if origin is empty?
}
```

---

## 📈 Quality Metrics

### Target Metrics

| Metric                   | Target  | Current |
| ------------------------ | ------- | ------- |
| Type Coverage            | 100%    | TBD     |
| Test Coverage            | ≥ 80%   | TBD     |
| Performance (Lighthouse) | ≥ 90    | TBD     |
| Security Grade (Snyk)    | A+      | TBD     |
| Bundle Size              | < 500KB | TBD     |
| E2E Test Pass Rate       | 100%    | TBD     |

---

## 🚀 Pre-Merge Checklist

**Vor jedem Commit:**

```bash
# 1. Fix formatting
pnpm lint --fix

# 2. Type check
pnpm type-check

# 3. Build
pnpm build

# 4. E2E tests (relevant)
pnpm test:e2e

# 5. Verify security
pnpm audit --audit-level=high
```

**Vor jedem Push zu develop/main:**

- [ ] Branch ist up-to-date mit main
- [ ] Alle tests passen
- [ ] Code reviewed (wenn möglich)
- [ ] Dependencies dokumentiert
- [ ] Docs aktualisiert

**Vor PR Merge:**

- [ ] GitHub Actions CI/CD ist grün
- [ ] Security scanning ist grün
- [ ] Mindestens 1 approval
- [ ] All conversations resolved

---

_Letzte Aktualisierung: 08.12.2025_
