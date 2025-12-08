# 🔄 MyDispatch - Realtime Subscription Patterns

**Version:** 1.0.0 | **Datum:** 09.12.2025 | **Status:** ✅ COMPLETE

---

## 📋 Inhaltsverzeichnis

1. [Realtime Übersicht](#1-realtime-übersicht)
2. [Supabase Realtime Architecture](#2-supabase-realtime-architecture)
3. [React Hooks für Realtime](#3-react-hooks-für-realtime)
4. [Häufige Use Cases](#4-häufige-use-cases)
5. [Performance & Optimierung](#5-performance--optimierung)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. Realtime Übersicht

**Realtime** = WebSocket-basierte Push-Updates von Supabase Database

```
Traditional (Polling):
Browser → API → Database (jede 5s)
❌ Hohe Latenz (5 Sekunden Verzögerung)
❌ Hohe Server-Last (viele Requests)
❌ Hohe Bandwidth-Nutzung

Realtime (WebSocket):
Database → PostgreSQL NOTIFY → WebSocket → Browser
✅ <100ms Latenz
✅ Low Server-Load
✅ Effiziente Bandwidth
```

---

## 2. Supabase Realtime Architecture

### Wie es funktioniert

```
┌──────────────────────────────────────────────────┐
│ DATABASE (PostgreSQL)                            │
│                                                  │
│ INSERT/UPDATE/DELETE on bookings table          │
│           ↓                                       │
│   PostgreSQL TRIGGER                            │
│   (NOTIFY 'bookings' with payload)              │
└────────────┬─────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────┐
│ SUPABASE REALTIME SERVER                         │
│                                                  │
│ - Listen to PostgreSQL NOTIFY                    │
│ - Check RLS Policies (Who can see this?)        │
│ - Filter by company_id (Multi-tenant)           │
│ - Broadcast to connected WebSocket clients      │
└────────────┬─────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────┐
│ BROWSER (WebSocket Connection)                   │
│                                                  │
│ supabase                                         │
│   .channel('bookings-xyz')                      │
│   .on('postgres_changes', (payload) => ...)     │
│   .subscribe()                                   │
│                                                  │
│ Update UI with new data                         │
└──────────────────────────────────────────────────┘
```

### RLS Policies & Realtime

**Wichtig:** RLS Policies werden auch bei Realtime angewendet!

```sql
-- Example: User kann nur ihre eigene company's bookings sehen
CREATE POLICY "select_own_company_realtime" ON bookings
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Resultat:
-- - Driver A connected to 'company_abc' channel
-- - Booking für company_abc aktualisiert → Driver A erhält Update
-- - Booking für company_def aktualisiert → Driver A erhält KEIN Update (RLS Schutz)
```

---

## 3. React Hooks für Realtime

### Hook: useRealtimeChanges (lib/realtime/hooks.ts)

```typescript
import { useRealtimeChanges } from '@/lib/realtime/hooks'

export function BookingList() {
  // Auto-subscribe to all bookings changes
  const { data: bookings, isLoading } = useRealtimeChanges('bookings', {
    filters: { company_id: 'company_xyz' },
  })

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  )
}
```

### Hook Features

```typescript
useRealtimeChanges(tableName, options) => {
  data: T[],           // Current data
  isLoading: boolean,  // Initial load state
  isSubscribed: boolean, // Connected to WebSocket
  error?: Error,       // Connection/subscription error
  refetch: () => Promise<void>, // Manual refresh
}

Options:
{
  filters?: {              // Optional filtering
    company_id: 'abc',
    status: 'active'
  },
  debounceMs?: 300,       // Debounce updates (prevent spam)
  optimisticUpdate?: true, // Optimistic UI updates
  onError?: (error) => {} // Error handler
}
```

### Manual Subscription (Advanced)

```typescript
'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function ChatMessages({ bookingId }: { bookingId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const supabase = createClient()

  useEffect(() => {
    // Initial load
    supabase
      .from('chat_messages')
      .select('*')
      .eq('booking_id', bookingId)
      .then(({ data }) => setMessages(data || []))

    // Subscribe to changes
    const subscription = supabase
      .channel(`chat-${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'chat_messages',
          filter: `booking_id=eq.${bookingId}`, // Important: Filter!
        },
        (payload) => {
          console.log('Change received:', payload)

          // Handle INSERT
          if (payload.eventType === 'INSERT') {
            setMessages((prev) => [...prev, payload.new as Message])
          }

          // Handle UPDATE
          if (payload.eventType === 'UPDATE') {
            setMessages((prev) => prev.map((m) => (m.id === payload.new.id ? payload.new : m)))
          }

          // Handle DELETE
          if (payload.eventType === 'DELETE') {
            setMessages((prev) => prev.filter((m) => m.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    // Cleanup
    return () => {
      subscription.unsubscribe()
    }
  }, [bookingId])

  return (
    <div className="space-y-2">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
    </div>
  )
}
```

---

## 4. Häufige Use Cases

### Use Case 1: Customer-Driver Chat

```typescript
// CustomerDriverChat.tsx (from components/communication/)
export function CustomerDriverChat({ bookingId, customerId, driverId }: CustomerDriverChatProps) {
  // Subscribe to chat messages for this booking
  const { data: messages } = useRealtimeChanges('chat_messages', {
    filters: { booking_id: bookingId },
  })

  // Subscribe to booking status changes
  const { data: booking } = useRealtimeChanges('bookings', {
    filters: { id: bookingId },
  })

  // Subscribe to driver location (new feature)
  const { data: location } = useRealtimeChanges('driver_locations', {
    filters: { driver_id: driverId },
  })

  return (
    <>
      <ChatWidget messages={messages} />
      <LocationMap location={location} />
      <BookingStatus status={booking.status} />
    </>
  )
}
```

### Use Case 2: Live Dashboard

```typescript
// Dashboard mit live-updating Metriken
export function CompanyDashboard() {
  // All bookings (today, for company)
  const { data: bookings } = useRealtimeChanges('bookings', {
    filters: {
      company_id: profile.company_id,
      created_at: '>=' + new Date().toISOString(),
    },
  })

  // Live metrics
  const activeBookings = bookings.filter((b) => b.status === 'in_progress').length
  const completedToday = bookings.filter((b) => b.status === 'completed').length
  const revenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + (b.price || 0), 0)

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card title="Active Bookings" value={activeBookings} /> {/* Updates live! */}
      <Card title="Completed Today" value={completedToday} />
      <Card title="Revenue" value={`€${revenue}`} />
    </div>
  )
}
```

### Use Case 3: Notification System

```typescript
// Real-time notifications
export function NotificationBell() {
  const { data: notifications } = useRealtimeChanges('notifications', {
    filters: { user_id: auth.user.id, read: false },
  })

  return <Bell className={notifications.length > 0 ? 'bg-red' : ''}>{notifications.length}</Bell>
}
```

### Use Case 4: Collaborative Editing (Future)

```typescript
// Multiple users editing same document
export function BookingEditor() {
  const { data: booking } = useRealtimeChanges('bookings', {
    filters: { id: bookingId },
  })

  return (
    <Form
      initialValues={booking}
      onSubmit={(values) => {
        // Optimistic update
        setBooking(values)

        // Server update
        supabase.from('bookings').update(values).eq('id', bookingId)
      }}
    />
  )
}
```

---

## 5. Performance & Optimierung

### Connection Management

```typescript
// ✅ GOOD: Single subscription per table
const { data: bookings } = useRealtimeChanges('bookings')

// ❌ BAD: Multiple subscriptions (memory leak)
for (let i = 0; i < 100; i++) {
  useRealtimeChanges('bookings') // 100 connections!
}

// ✅ GOOD: Memoized subscriptions
const subscriptions = useMemo(
  () => ({
    bookings: useRealtimeChanges('bookings'),
    drivers: useRealtimeChanges('drivers'),
  }),
  []
)
```

### Filtering for Performance

```typescript
// ❌ INEFFICIENT: Subscribe to ALL bookings
const { data: allBookings } = useRealtimeChanges('bookings')
const filtered = allBookings.filter((b) => b.company_id === companyId)

// ✅ EFFICIENT: Filter at subscription level
const { data: bookings } = useRealtimeChanges('bookings', {
  filters: { company_id: companyId },
})
```

### Debouncing High-Frequency Updates

```typescript
// Location updates every second from drivers
const { data: locations } = useRealtimeChanges('driver_locations', {
  debounceMs: 1000, // Only update UI every 1 second
  filters: { company_id: companyId },
})
```

### Selective Field Updates

```typescript
// Only subscribe to specific fields (less bandwidth)
const { data: drivers } = useRealtimeChanges('drivers', {
  select: 'id,name,current_location,status', // Not: avatar, full_profile, etc.
  filters: { status: 'active' },
})
```

---

## 6. Troubleshooting

### Problem: "WebSocket connection failed"

**Symptoms:**

- `isSubscribed: false` in hook
- Console: "Failed to connect to realtime server"

**Solutions:**

```typescript
// 1. Check Supabase project is alive
const { data, error } = await supabase.auth.getUser()

// 2. Check RLS policies exist
// Supabase Dashboard → RLS Policies tab

// 3. Check company_id is correct
const { data: profile } = await supabase
  .from('profiles')
  .select('company_id')
  .eq('id', user.id)
  .single()

// 4. Try manual subscription
const channel = supabase.channel('test')
const subscription = channel.subscribe((status) => {
  console.log('Realtime status:', status)
})
```

### Problem: "No updates received"

**Cause:** RLS Policy blocking

**Solution:**

```sql
-- Debug: Check if user can SELECT the table
SELECT * FROM bookings WHERE company_id = auth.user.company_id;

-- If this returns no rows, RLS is blocking
-- Fix: Add/update RLS policy

CREATE POLICY "select_own_company" ON bookings
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );
```

### Problem: "Memory leak / connection not closed"

**Solution:**

```typescript
useEffect(() => {
  const subscription = supabase.channel(...).subscribe()

  // IMPORTANT: Cleanup on unmount
  return () => subscription.unsubscribe()
}, [])
```

### Problem: "Updates lag or delayed"

**Solution:**

```typescript
// 1. Check network latency
// DevTools → Network → Messages (filter by 'WebSocket')

// 2. Reduce debouncing
const { data } = useRealtimeChanges('bookings', {
  debounceMs: 100, // Instead of 300
})

// 3. Check server load
// Supabase Dashboard → Logs → Look for warnings
```

---

## Summary: Realtime Best Practices

| Aspekt             | ✅ DO                           | ❌ DON'T                   |
| ------------------ | ------------------------------- | -------------------------- |
| **Subscriptions**  | Memoize, cleanup                | Create on every render     |
| **Filtering**      | Filter at subscription          | Filter in component        |
| **RLS**            | Implement, test                 | Forget RLS policies        |
| **Performance**    | Debounce, select fields         | Subscribe to all fields    |
| **Error Handling** | Catch errors                    | Ignore connection failures |
| **Company-ID**     | Always filter by company_id     | Forget multi-tenant filter |
| **Cleanup**        | Unsubscribe in useEffect return | Leave connections open     |

---

**Last Updated:** 09.12.2025 | **For questions:** See `ARCHITECTURE_MASTER.md` → Section 9
