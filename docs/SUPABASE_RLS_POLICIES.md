# 🔐 Supabase Multi-Tenant Security & RLS Policies

**MyDispatch Projekt:** ykfufejycdgwonrlbhzn (Frankfurt/eu-central-1)
**Created:** 09.12.2025 | Session 15
**Status:** 🟢 Ready for Implementation

---

## 📋 Übersicht

Dieses Dokument beschreibt die **Row-Level Security (RLS) Policies** für strikte Multi-Tenant Isolation in MyDispatch.

### Defense-in-Depth Strategy

```
┌─────────────────────────────────────────┐
│ Layer 1: middleware.ts                  │
│ - Subscription status check              │
│ - Master account bypass                  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Layer 2: API Routes                      │
│ - User authentication                    │
│ - company_id validation                  │
│ - Role-based access control              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Layer 3: RLS Policies (Database)        │
│ - Row-level filtering                    │
│ - Cannot be bypassed from app            │
│ - Final security layer                   │
└─────────────────────────────────────────┘
```

---

## 🔐 Kritische RLS Policies

### 1. BOOKINGS Table (Kern-Feature)

**Status:** ⚠️ MUST IMPLEMENT

```sql
-- Enable RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- SELECT Policy: Nur eigene company_id sehen
CREATE POLICY "select_own_company" ON bookings
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

-- INSERT Policy: Nur für eigene company_id erstellen
CREATE POLICY "insert_own_company" ON bookings
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

-- UPDATE Policy: Nur eigene Buchungen ändern
CREATE POLICY "update_own_company" ON bookings
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

-- DELETE Policy: Nur eigene Buchungen löschen
CREATE POLICY "delete_own_company" ON bookings
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

### 2. CUSTOMERS Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON customers
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON customers
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_company" ON customers
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "delete_own_company" ON customers
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

### 3. DRIVERS Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON drivers
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON drivers
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_company" ON drivers
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "delete_own_company" ON drivers
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

### 4. VEHICLES Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON vehicles
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON vehicles
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_company" ON vehicles
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "delete_own_company" ON vehicles
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

### 5. INVOICES Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON invoices
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON invoices
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_company" ON invoices
  FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "delete_own_company" ON invoices
  FOR DELETE
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

### 6. COMPANIES Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON companies
  FOR SELECT
  USING (
    id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

-- UPDATE: Nur für company_admin Rolle
CREATE POLICY "update_own_company" ON companies
  FOR UPDATE
  USING (
    id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid() AND role = 'company_admin'
    )
  )
  WITH CHECK (
    id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid() AND role = 'company_admin'
    )
  );
```

---

### 7. PROFILES Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_profile" ON profiles
  FOR SELECT
  USING (
    id = auth.uid()
    OR
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "update_own_profile" ON profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
```

---

### 8. PAYMENTS Table

**Status:** ⚠️ MUST IMPLEMENT

```sql
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_company" ON payments
  FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "insert_own_company" ON payments
  FOR INSERT
  WITH CHECK (
    company_id = (
      SELECT company_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

---

## 📊 RLS Policy Summary Table

| Table     | SELECT | INSERT | UPDATE     | DELETE | Status     |
| --------- | ------ | ------ | ---------- | ------ | ---------- |
| bookings  | ✅     | ✅     | ✅         | ✅     | 🟡 Pending |
| customers | ✅     | ✅     | ✅         | ✅     | 🟡 Pending |
| drivers   | ✅     | ✅     | ✅         | ✅     | 🟡 Pending |
| vehicles  | ✅     | ✅     | ✅         | ✅     | 🟡 Pending |
| invoices  | ✅     | ✅     | ✅         | ✅     | 🟡 Pending |
| companies | ✅     | -      | ✅ (admin) | -      | 🟡 Pending |
| profiles  | ✅     | -      | ✅ (own)   | -      | 🟡 Pending |
| payments  | ✅     | ✅     | -          | -      | 🟡 Pending |

---

## 🛠️ Implementation Steps

### 1. Supabase Dashboard Access

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/policies

2. Wähle Table: **bookings**

3. Klicke: **"New Policy"**

4. Kopiere die SQL aus diesem Dokument

---

### 2. SQL Console Alternative

Alle Policies kannst du auch via SQL Console hinzufügen:

```bash
# Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/sql/new
# Kopiere alle SQL-Statements und führe sie aus
```

---

### 3. Verification nach Implementation

```sql
-- Liste alle RLS Policies auf
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
```

---

## 🧪 Testing RLS Policies

### Test 1: Cross-Company Data Access

```sql
-- Als Company A angemeldet
SELECT * FROM bookings;  -- Sollte nur Company A Bookings zeigen

-- Versuche, Company B's Booking zu sehen
SELECT * FROM bookings
WHERE company_id = 'company-b-id';  -- ❌ MUST FAIL
```

### Test 2: INSERT Check

```sql
-- Versuche, Booking für andere Company zu erstellen
INSERT INTO bookings (
  company_id,
  customer_id,
  driver_id,
  status
) VALUES (
  'other-company-id',  -- ❌ NOT OWN company_id
  'customer-1',
  'driver-1',
  'pending'
);
-- MUST FAIL: "new row violates row level security policy"
```

---

## 🔍 Häufige Fehler

| Fehler                                  | Ursache           | Lösung                       |
| --------------------------------------- | ----------------- | ---------------------------- |
| `"permission denied for schema public"` | RLS zu strict     | Gib Service Role Zugriff     |
| `"violates row level security policy"`  | Wrong company_id  | Use profile's company_id     |
| Leere Results obwohl Data existiert     | RLS Filter falsch | Prüfe USING Clause           |
| Zu viele Datenzugriffe möglich          | RLS nicht enabled | `ALTER TABLE ... ENABLE RLS` |

---

## ✅ Security Checklist

- [ ] RLS enabled auf ALLEN Tables
- [ ] SELECT Policies erlauben nur eigene company_id
- [ ] INSERT/UPDATE/DELETE checken company_id
- [ ] service_role kann alle Daten sehen (für Admin)
- [ ] Anonyme User haben KEINE Permissions
- [ ] Multi-Tenant Daten VOLLSTÄNDIG getrennt
- [ ] RLS Policies getestet mit verschiedenen Users
- [ ] Logging aktiviert für Policy Violations
- [ ] Team trainiert auf Security Best Practices
- [ ] Dokumentation aktualisiert

---

## 🚀 Implementierungs-Priorität

### Sofort (P0 - Critical)

- ✅ bookings
- ✅ customers
- ✅ drivers
- ✅ vehicles

### Bald (P1 - High)

- ✅ invoices
- ✅ payments
- ✅ profiles

### Later (P2 - Medium)

- ✅ companies
- ✅ audit_logs (wenn vorhanden)

---

## 📚 Referenzen

- **Supabase RLS Docs:** https://supabase.com/docs/guides/auth/row-level-security
- **Multi-Tenant Guide:** https://supabase.com/docs/guides/realtime/concepts/postgres-rls
- **Security Best Practices:** https://supabase.com/docs/guides/platform/security

---

**Version:** 1.0.0 | **Status:** 🟢 Ready | **Date:** 09.12.2025
