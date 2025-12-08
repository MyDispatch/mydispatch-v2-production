# MyDispatch - Datenbank-Schema & RLS Policies

**Version:** 2.0.1 | **Datum:** 08.12.2025 | **Database:** Supabase PostgreSQL (ykfufejycdgwonrlbhzn)

---

## 📋 Übersicht

Dokumentiert alle Datenbank-Tabellen, deren Beziehungen, Constraints und Row Level Security (RLS) Policies.

**Kritische Regel:** Alle Tabellen müssen `company_id` enthalten und mit RLS geschützt sein!

---

## 🏢 Core-Tabellen (Multi-Tenant)

### 1. `companies` - Unternehmen/Mandanten

```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  logo_url TEXT,
  website TEXT,
  company_slug TEXT UNIQUE,  -- Für /c/[company] Landing Pages

  -- Subscription
  subscription_status TEXT DEFAULT 'trial',  -- trial | active | cancelled | expired
  subscription_plan TEXT DEFAULT 'starter',  -- starter | business | enterprise
  subscription_period_end TIMESTAMPTZ,

  -- Stripe
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,

  -- Bank Info (für Finanzmodul)
  bank_name TEXT,
  bank_iban TEXT,
  bank_bic TEXT,

  -- Company Details
  tax_id TEXT,  -- USt-ID Nummer
  registration_number TEXT,  -- Handelsregisternummer
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'DE',

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Indizes:**

- `company_slug` (Unique)
- `stripe_customer_id` (Unique)

**RLS Policy:**

```sql
-- Nur Members dieser Company können lesen
CREATE POLICY "Users can read their company" ON companies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = companies.id
      AND user_companies.user_id = auth.uid()
    )
  );

-- Nur Owner/Admin kann updaten
CREATE POLICY "Only company admins can update" ON companies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = companies.id
      AND user_companies.user_id = auth.uid()
      AND user_companies.role IN ('owner', 'admin')
    )
  );
```

---

### 2. `profiles` - Benutzer-Profile

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Name
  first_name TEXT,
  last_name TEXT,

  -- Contact
  phone TEXT,
  avatar_url TEXT,

  -- Role (Wichtig für Permissions!)
  role TEXT DEFAULT 'customer',  -- dispatcher | driver | customer | admin

  -- Status
  status TEXT DEFAULT 'active',  -- active | inactive | suspended

  -- Zeitstempel
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  -- Denormalisiert für schnelle Abfrage (wird via Trigger gesetzt)
  company_id UUID  -- Für schnelle Abfrage (siehe user_companies)
);
```

**RLS Policies:**

```sql
-- User kann nur sich selbst lesen
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- User kann nur sich selbst updaten
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
```

---

### 3. `user_companies` - User-Company Zuordnung (Multi-Tenant)

```sql
CREATE TABLE user_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,

  -- Role innerhalb dieser Company
  role TEXT DEFAULT 'dispatcher',  -- owner | admin | dispatcher | driver | customer

  -- Permissions (JSON Array)
  permissions TEXT[] DEFAULT ARRAY[]::TEXT[],

  -- Status
  is_active BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, company_id)
);
```

**Index:** `user_id, company_id` (Composite)

**RLS Policies:**

```sql
-- User kann Zuordnungen seiner Company sehen
CREATE POLICY "Users can view company members" ON user_companies
  FOR SELECT USING (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
  );

-- Nur Company-Admin kann updaten
CREATE POLICY "Only admins can manage members" ON user_companies
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_companies uc
      WHERE uc.company_id = user_companies.company_id
      AND uc.user_id = auth.uid()
      AND uc.role IN ('owner', 'admin')
    )
  );
```

---

## 🚗 Transport-Tabellen

### 4. `bookings` - Aufträge/Fahrten (KRITISCH)

```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Auftrag-Details
  customer_id UUID REFERENCES customers(id),
  driver_id UUID REFERENCES drivers(id),
  vehicle_id UUID REFERENCES vehicles(id),

  -- Adressen
  pickup_address TEXT NOT NULL,
  pickup_location GEOGRAPHY(POINT),  -- PostGIS
  pickup_time TIMESTAMPTZ NOT NULL,

  dropoff_address TEXT NOT NULL,
  dropoff_location GEOGRAPHY(POINT),

  -- Fahrt-Details
  passengers INTEGER DEFAULT 1,
  notes TEXT,

  -- Pricing
  price DECIMAL(10, 2),
  payment_method TEXT,  -- card | cash | invoice | transfer
  payment_status TEXT DEFAULT 'pending',  -- pending | paid | overdue | cancelled

  -- Status (WICHTIG: State Machine)
  status TEXT DEFAULT 'pending',
  -- States: pending → confirmed → assigned → in_progress → completed
  --         pending → cancelled (any point)

  -- Zeitstempel
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Indizes:**

```sql
CREATE INDEX idx_bookings_company_id ON bookings(company_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_driver_id ON bookings(driver_id);
CREATE INDEX idx_bookings_created_at ON bookings(created_at DESC);
```

**RLS Policies:**

```sql
-- Dispatcher kann alle Aufträge seiner Company sehen
CREATE POLICY "Dispatchers view all company bookings" ON bookings
  FOR SELECT USING (
    company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())
  );

-- Fahrer kann nur seine zugewiesenen Aufträge sehen
CREATE POLICY "Drivers see only assigned bookings" ON bookings
  FOR SELECT USING (
    driver_id = (SELECT id FROM drivers WHERE user_id = auth.uid())
  );

-- Nur Dispatcher können updaten
CREATE POLICY "Only dispatchers can update bookings" ON bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = bookings.company_id
      AND user_companies.user_id = auth.uid()
      AND user_companies.role IN ('dispatcher', 'admin')
    )
  );
```

---

### 5. `drivers` - Fahrer

```sql
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  user_id UUID REFERENCES auth.users(id),  -- NULL für externe Fahrer

  -- Persönlich
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  avatar_url TEXT,

  -- Status
  status TEXT DEFAULT 'available',  -- available | busy | offline | inactive

  -- Lizenz
  license_number TEXT,
  license_expiry DATE,

  -- Bankinfo (für Auszahlungen)
  bank_iban TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**RLS Policies:**

```sql
-- Dispatcher sieht alle Fahrer der Company
CREATE POLICY "Dispatchers view drivers" ON drivers
  FOR SELECT USING (
    company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())
  );

-- Fahrer sieht nur sich selbst
CREATE POLICY "Drivers see own profile" ON drivers
  FOR SELECT USING (user_id = auth.uid());
```

---

### 6. `vehicles` - Fahrzeuge

```sql
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Fahrzeug-Details
  license_plate TEXT NOT NULL UNIQUE,
  make TEXT,  -- Hersteller (z.B. "Mercedes")
  model TEXT,
  year INTEGER,
  color TEXT,

  -- Status
  status TEXT DEFAULT 'active',  -- active | maintenance | inactive

  -- Kapazität
  passenger_capacity INTEGER DEFAULT 4,

  -- Ausstattung
  has_wheelchair_access BOOLEAN DEFAULT false,
  has_wifi BOOLEAN DEFAULT false,
  features TEXT[],

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 👥 Kunden & Kontakt

### 7. `customers` - Kunden

```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Name
  salutation TEXT,  -- Mr | Mrs | other
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,

  -- Kontakt
  email TEXT,
  phone TEXT NOT NULL,

  -- Adresse
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'DE',

  -- Status
  status TEXT DEFAULT 'active',  -- active | inactive | blocked

  -- CRM
  created_at TIMESTAMPTZ DEFAULT now(),
  last_booking_date TIMESTAMPTZ,
  total_bookings INTEGER DEFAULT 0,
  preferred_driver_id UUID
);
```

---

## 💰 Finanzmodul

### 8. `invoices` - Rechnungen

```sql
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Invoice Details
  invoice_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES customers(id),

  -- Zeitstempel
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,

  -- Betrag
  subtotal DECIMAL(10, 2) NOT NULL,
  tax_rate DECIMAL(5, 2) DEFAULT 19.00,
  tax_amount DECIMAL(10, 2),
  total_amount DECIMAL(10, 2) NOT NULL,

  -- Status
  status TEXT DEFAULT 'pending',  -- pending | paid | overdue | cancelled
  payment_date TIMESTAMPTZ,

  -- Inhalt
  description TEXT,
  line_items JSONB,  -- Array von Positionen

  -- Dates
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

---

### 9. `cash_book_entries` - Kassenbuch

```sql
CREATE TABLE cash_book_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Kategorie
  entry_type TEXT NOT NULL,  -- income | expense | transfer
  category TEXT,

  -- Betrag
  amount DECIMAL(10, 2) NOT NULL,
  net_amount DECIMAL(10, 2),
  tax_amount DECIMAL(10, 2),
  tax_rate DECIMAL(5, 2),
  balance_after DECIMAL(10, 2),  -- Saldo nach dieser Eintrag

  -- Referenz
  booking_id UUID REFERENCES bookings(id),
  invoice_id UUID REFERENCES invoices(id),

  -- Beschreibung
  description TEXT NOT NULL,
  entry_date DATE NOT NULL,
  entry_number TEXT UNIQUE,

  -- Belegnummern
  receipt_number TEXT,
  receipt_url TEXT,  -- URL zum PDF

  -- Stornierung
  is_cancelled BOOLEAN DEFAULT false,
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID,
  cancellation_reason TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 📝 Angebote & Quoten

### 10. `quotes` - Angebote

```sql
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  customer_id UUID REFERENCES customers(id),

  -- Details
  quote_number TEXT NOT NULL UNIQUE,
  description TEXT,

  -- Pricing
  subtotal DECIMAL(10, 2),
  tax_rate DECIMAL(5, 2) DEFAULT 19.00,
  tax_amount DECIMAL(10, 2),
  total_amount DECIMAL(10, 2) NOT NULL,

  -- Gültig
  valid_from DATE,
  valid_until DATE,

  -- Status
  status TEXT DEFAULT 'draft',  -- draft | sent | accepted | rejected | expired

  -- Zeitstempel
  created_at TIMESTAMPTZ DEFAULT now(),
  sent_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE quote_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,

  description TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(10, 2),
  total DECIMAL(10, 2)
);
```

---

## 🕐 Schichten & Planung

### 11. `driver_shifts` - Fahrer-Schichten

```sql
CREATE TABLE driver_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  driver_id UUID NOT NULL REFERENCES drivers(id),

  -- Schicht-Zeit
  shift_start TIMESTAMPTZ NOT NULL,
  shift_end TIMESTAMPTZ NOT NULL,

  -- Status
  status TEXT DEFAULT 'pending',  -- pending | confirmed | completed | cancelled

  -- Notizen
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 💬 Kommunikation

### 12. `chat_messages` - Chat für AI/Support

```sql
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- User
  user_id UUID REFERENCES auth.users(id),

  -- Portal
  portal TEXT NOT NULL,  -- customer | driver | admin | partner

  -- Message
  message TEXT NOT NULL,
  response TEXT,

  -- Portal-Bot Name
  bot_name TEXT DEFAULT 'AI Assistant',

  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 📧 Team & Einladungen

### 13. `team_invitations` - Team-Einladungen

```sql
CREATE TABLE team_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),

  -- Einladung
  email TEXT NOT NULL,
  role TEXT DEFAULT 'dispatcher',

  -- Token
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,

  -- Status
  accepted_at TIMESTAMPTZ,
  used_by_user_id UUID REFERENCES auth.users(id),

  created_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID NOT NULL
);
```

---

## 🔍 View: `company_users` - Alle Users einer Company

```sql
CREATE VIEW company_users AS
SELECT DISTINCT
  uc.user_id,
  uc.company_id,
  p.first_name,
  p.last_name,
  p.role,
  uc.role as company_role,
  p.email
FROM user_companies uc
JOIN profiles p ON p.id = uc.user_id
WHERE uc.is_active = true;
```

---

## 🔐 Trigger: Auto-set `company_id` in Profile

```sql
CREATE OR REPLACE FUNCTION set_profile_company_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Wenn User der einzigen Company gehört, set company_id
  SELECT company_id INTO NEW.company_id FROM user_companies
  WHERE user_id = NEW.id
  LIMIT 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profile_company_id_trigger
AFTER INSERT OR UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION set_profile_company_id();
```

---

## ✅ RLS Policy Checklist

- [ ] Alle Tabellen haben RLS aktiviert (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- [ ] Alle SELECT Policies filtern nach `company_id`
- [ ] INSERT Policies setzen automatisch `company_id` = current user's company
- [ ] UPDATE Policies prüfen Ownership + Role
- [ ] DELETE Policies prüfen Admin-Status
- [ ] Service Role Policies erlauben alles (für Edge Functions)

---

## 📊 Performance-Indizes

```sql
-- Kritische Indizes
CREATE INDEX idx_bookings_company_id_status ON bookings(company_id, status);
CREATE INDEX idx_drivers_company_id ON drivers(company_id);
CREATE INDEX idx_invoices_company_id_status ON invoices(company_id, status);
CREATE INDEX idx_quotes_company_id_status ON quotes(company_id, status);
CREATE INDEX idx_user_companies_user_id ON user_companies(user_id);
CREATE INDEX idx_user_companies_company_id ON user_companies(company_id);
```

---

## 🚀 Migration durchführen

```bash
# Datenbank-Änderungen anwenden
supabase db push

# Migrations anschauen (optional)
supabase migration list

# Auf Production deployen
supabase db push --linked
```

---

_Letzte Aktualisierung: 08.12.2025_
