# MyDispatch - React Component Patterns

**Version:** 2.0.1 | **Datum:** 08.12.2025 | **Stack:** React 19, Next.js 16 (App Router), TypeScript 5

---

## 📋 Übersicht

Dokumentiert alle Patterns für React-Komponenten in MyDispatch: Server vs. Client, Data Fetching, State Management, Styling.

---

## 🔄 Server vs. Client Components

### ✅ Server Components (async, default in App Router)

```typescript
// ✅ RICHTIG: app/dashboard/page.tsx
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient() // ← Server-only!
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('company_id', user.company_id) // ← Multi-Tenant!

  // Daten direkt an Client-Komponente übergeben
  return <BookingsClient initialData={bookings} />
}
```

**Regeln:**

- Datenbank-Queries auf Server
- `await createClient()` (mit `@supabase/ssr`)
- Auth-Checks
- `export const dynamic = 'force-dynamic'` für Auth-abhängige Seiten
- Daten als Props an Client-Komponenten übergeben

---

### 🖱️ Client Components (`'use client'`)

```typescript
// ✅ RICHTIG: components/bookings/BookingsClient.tsx
'use client'

import { createClient } from '@/lib/supabase/client' // ← Client-only!
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface BookingsClientProps {
  initialData: Booking[]
  companyId: string
}

export function BookingsClient({ initialData, companyId }: BookingsClientProps) {
  const [bookings, setBookings] = useState(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleCreateBooking = async (data: BookingFormData) => {
    setIsLoading(true)
    try {
      const { data: newBooking, error } = await supabase
        .from('bookings')
        .insert({
          ...data,
          company_id: companyId, // ← IMMER!
          status: 'pending',
        })
        .select()
        .single()

      if (error) throw error

      setBookings([newBooking, ...bookings])
      toast.success('Auftrag erstellt')
    } catch (error) {
      toast.error('Fehler beim Erstellen des Auftrags')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <BookingForm onSubmit={handleCreateBooking} isLoading={isLoading} />
      <BookingsList bookings={bookings} />
    </div>
  )
}
```

**Regeln:**

- Interaktive UI (Buttons, Forms, State)
- `'use client'` am Top
- `createClient()` ohne `await`
- Error Handling mit Toast (Sonner)
- Props von Server-Komponente

---

## 📂 Komponenten-Struktur

### Verzeichnis-Layout

```
components/
├── ui/                    # shadcn/ui Komponenten (Basis-Bausteine)
│   ├── button.tsx
│   ├── dialog.tsx
│   ├── input.tsx
│   ├── select.tsx
│   └── ... (andere Radix UI Komponenten)
│
├── layout/                # Page-Layout Komponenten
│   ├── MainLayout.tsx     # Wrapper mit Sidebar + Header
│   ├── Sidebar.tsx        # Navigation
│   ├── Header.tsx         # Top-Bar
│   └── Footer.tsx         # Footer (bg-primary text-white)
│
├── bookings/              # Feature: Aufträge
│   ├── BookingsPageClient.tsx
│   ├── BookingsList.tsx
│   ├── BookingForm.tsx
│   ├── BookingStatusBadge.tsx
│   └── BookingDetail.tsx
│
├── drivers/               # Feature: Fahrer
│   ├── DriversList.tsx
│   ├── DriverForm.tsx
│   └── DriverStatus.tsx
│
├── dashboard/             # Feature: Dashboard
│   ├── DashboardHeader.tsx
│   ├── DashboardCharts.tsx
│   ├── DashboardMapWidget.tsx
│   ├── DashboardStats.tsx
│   └── DashboardMetrics.tsx
│
├── shared/                # Wiederverwendbare Komponenten
│   ├── LoadingSpinner.tsx
│   ├── EmptyState.tsx
│   ├── ErrorBoundary.tsx
│   └── Pagination.tsx
│
├── design-system/         # Design-System Komponenten
│   ├── StatusBadges.tsx
│   ├── DataTable.tsx
│   └── FormComponents.tsx
│
├── chat/                  # AI Chat
│   ├── ChatProvider.tsx
│   ├── PortalChat.tsx
│   └── ChatMessage.tsx
│
└── auth/                  # Auth-Komponenten
    ├── LoginForm.tsx
    ├── SignUpForm.tsx
    └── PasswordReset.tsx
```

---

## 🎨 Design-System & Styling

### Farben (Tailwind + config/design-tokens.ts)

```typescript
// Primary-Farbe: #343f60 (CI-Blau)
className = 'bg-primary text-white' // ← Company-Farbe

// Footer immer:
className = 'bg-primary text-white'

// Status-Farben:
const statusConfig = {
  pending: { label: 'Ausstehend', className: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Bestätigt', className: 'bg-blue-100 text-blue-800' },
  assigned: { label: 'Zugewiesen', className: 'bg-purple-100 text-purple-800' },
  in_progress: { label: 'Unterwegs', className: 'bg-orange-100 text-orange-800' },
  completed: { label: 'Abgeschlossen', className: 'bg-green-100 text-green-800' },
}
```

### Komponenten mit shadcn/ui

```typescript
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// Button Variants
<Button variant="default">Primär</Button>
<Button variant="secondary">Sekundär</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Löschen</Button>

// Input mit Label
<label htmlFor="email" className="block text-sm font-medium">E-Mail</label>
<Input id="email" type="email" placeholder="Email eingeben" />

// Select
<Select defaultValue="pending">
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="pending">Ausstehend</SelectItem>
    <SelectItem value="confirmed">Bestätigt</SelectItem>
  </SelectContent>
</Select>
```

---

## 📊 Data Fetching & State Management

### Server-Side Fetching (Bevorzugt)

```typescript
// ✅ BEST: Daten auf Server fetchen, Minimal JavaScript
export default async function Page() {
  const supabase = await createClient()
  const { data: bookings } = await supabase.from('bookings').select('*').eq('company_id', companyId)

  return <BookingsList bookings={bookings} /> // ← Static props
}
```

### Client-Side Fetching (mit Hook)

```typescript
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function BookingsWidget() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchBookings = async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('company_id', companyId)
        .limit(10)

      if (data) setBookings(data)
      setLoading(false)
    }

    fetchBookings()
  }, [companyId])

  if (loading) return <LoadingSpinner />
  if (bookings.length === 0) return <EmptyState />

  return <BookingsList bookings={bookings} />
}
```

### Real-Time Subscriptions

```typescript
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function RealtimeBookings({ companyId }: { companyId: string }) {
  const [bookings, setBookings] = useState([])
  const supabase = createClient()

  useEffect(() => {
    // Initiales Fetch
    supabase
      .from('bookings')
      .select('*')
      .eq('company_id', companyId)
      .then(({ data }) => setBookings(data || []))

    // Real-Time Subscription
    const subscription = supabase
      .channel(`bookings:${companyId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookings',
          filter: `company_id=eq.${companyId}`,
        },
        (payload) => {
          setBookings((prev) => [payload.new, ...prev])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [companyId, supabase])

  return <BookingsList bookings={bookings} />
}
```

---

## 📝 Forms & Validierung

### React Hook Form + Zod

```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const bookingSchema = z.object({
  customer_name: z.string().min(2, 'Name zu kurz'),
  customer_phone: z.string().regex(/^\+?[0-9\s-]{10,}$/, 'Ungültige Telefonnummer'),
  pickup_address: z.string().min(5, 'Adresse zu kurz'),
  dropoff_address: z.string().min(5, 'Adresse zu kurz'),
  pickup_time: z.string().datetime('Ungültige Uhrzeit'),
  price_estimate: z.number().positive('Preis muss > 0 sein'),
})

type BookingFormData = z.infer<typeof bookingSchema>

export function BookingForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
  })

  const onSubmit = async (data: BookingFormData) => {
    // API Call
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Name</label>
        <Input {...register('customer_name')} />
        {errors.customer_name && (
          <p className="text-red-500 text-sm">{errors.customer_name.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Wird erstellt...' : 'Auftrag erstellen'}
      </Button>
    </form>
  )
}
```

---

## 🔔 Error Handling & Notifications

### Toast Notifications (Sonner)

```typescript
import { toast } from 'sonner'

// Success
toast.success('Auftrag erstellt!')

// Error
toast.error('Fehler beim Speichern')

// Loading (Promise)
toast.promise(saveBooking(data), {
  loading: 'Speichern...',
  success: 'Auftrag gespeichert!',
  error: 'Fehler beim Speichern',
})

// Custom
toast.custom((t) => <div className="bg-white p-4 rounded shadow">Benutzerdefinierte Nachricht</div>)
```

### Error Boundaries

```typescript
'use client'

import { ReactNode } from 'react'

export class ErrorBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-100 text-red-800 rounded">
          <h2>Etwas ist schief gelaufen</h2>
          <p>{this.state.error?.message}</p>
        </div>
      )
    }

    return this.props.children
  }
}
```

---

## 🧪 Testing Patterns

### Unit Test (Jest)

```typescript
// components/__tests__/BookingForm.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { BookingForm } from '@/components/bookings/BookingForm'

describe('BookingForm', () => {
  it('should validate phone number', async () => {
    render(<BookingForm />)

    const input = screen.getByPlaceholderText('Telefonnummer')
    fireEvent.change(input, { target: { value: 'invalid' } })

    const submitBtn = screen.getByText('Auftrag erstellen')
    fireEvent.click(submitBtn)

    await screen.findByText('Ungültige Telefonnummer')
  })
})
```

### E2E Test (Playwright)

```typescript
// e2e/bookings.spec.ts
import { test, expect } from '@playwright/test'

test('create booking flow', async ({ page }) => {
  await page.goto('/dashboard')
  await page.click('text=Neuer Auftrag')

  await page.fill('[name="customer_name"]', 'Max Mustermann')
  await page.fill('[name="customer_phone"]', '+4917672477746')

  await page.click('text=Erstellen')

  await expect(page).toContainText('Auftrag erstellt!')
})
```

---

## 🔄 Häufige Patterns

### Loading State Management

```typescript
const [isLoading, setIsLoading] = useState(false)

const handleAction = async () => {
  setIsLoading(true)
  try {
    await apiCall()
  } finally {
    setIsLoading(false) // ← Wichtig: auch bei Error!
  }
}
```

### Conditional Rendering

```typescript
// ✅ RICHTIG: null-Check vor Render
{
  user?.role === 'dispatcher' && <DispatcherFeatures />
}

// ✅ Optional Chaining
;<span>{booking?.customer?.name || 'Unbekannt'}</span>

// ✅ Ternary für zwei Zustände
{
  isLoading ? <Spinner /> : <Content />
}

// ❌ FALSCH: Falsy-Werte können Hidden sein
{
  user && <Profile />
} // user === 0 würde nicht rendern!
```

### Component Composition

```typescript
// ✅ Komponenten zerlegen
export function BookingDetail({ booking }: { booking: Booking }) {
  return (
    <div>
      <BookingHeader booking={booking} />
      <BookingBody booking={booking} />
      <BookingFooter booking={booking} />
    </div>
  )
}

// Jede Komponente kann 'use client' sein
;('use client')
function BookingHeader({ booking }: { booking: Booking }) {
  return <h2>{booking.id}</h2>
}
```

---

## 🎯 Best Practices

| Pattern              | ✅ DO                                  | ❌ DON'T                      |
| -------------------- | -------------------------------------- | ----------------------------- |
| **Company-ID**       | Immer filtern: `.eq('company_id', id)` | Vergessen → Multi-Tenant Bug  |
| **Server/Client**    | Daten auf Server fetchen               | Alle Daten auf Client laden   |
| **Styling**          | shadcn/ui + Tailwind                   | Inline-Styles oder eigene CSS |
| **Fehlerbehandlung** | try/catch + Toast                      | Silent-Fail oder console.log  |
| **Loading State**    | Immer `finally` Block                  | Spinner bleibt hängen         |
| **Language**         | Deutsche Texte im UI                   | Englisch in Business-App      |
| **Validation**       | Zod + React Hook Form                  | Ad-hoc if-Checks              |
| **Real-Time**        | Supabase Channels                      | Manual Polling                |

---

_Letzte Aktualisierung: 08.12.2025_
