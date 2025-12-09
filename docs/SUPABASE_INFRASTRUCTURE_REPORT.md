# Supabase Infrastructure Report

**Generiert:** Session 14 (Dezember 2025)
**Projekt:** ykfufejycdgwonrlbhzn (Frankfurt / eu-central-1)
**Status:** 🟢 Aktiv

---

## 📊 Zusammenfassung

| Kategorie                | Anzahl | Status                   |
| ------------------------ | ------ | ------------------------ |
| Tabellen                 | 38     | ✅ Alle mit RLS          |
| Migrations               | 13     | ✅ Angewendet            |
| Extensions (installiert) | 6      | ✅ Aktiv                 |
| Edge Functions           | 2      | ⚠️ 1 problematisch       |
| Security Advisors        | 41     | 🔴 Fixes erforderlich    |
| Performance Advisors     | 100+   | 🟡 Optimierung empfohlen |

---

## 🗄️ Datenbank-Schema (38 Tabellen)

### Core Business Tables

| Tabelle                    | Zweck                                       | RLS |
| -------------------------- | ------------------------------------------- | --- |
| `companies`                | Multi-Tenant Unternehmen                    | ✅  |
| `profiles`                 | Benutzerprofile (denormalisiert company_id) | ✅  |
| `user_companies`           | M:N User-Company Beziehung                  | ✅  |
| `bookings`                 | Aufträge/Fahrten                            | ✅  |
| `booking_requests`         | Buchungsanfragen                            | ✅  |
| `booking_history`          | Auftragshistorie                            | ✅  |
| `customers`                | Kundenstammdaten                            | ✅  |
| `customer_accounts`        | Kundenkonten                                | ✅  |
| `customer_contact_persons` | Kundenansprechpartner                       | ✅  |
| `customer_cost_centers`    | Kostenstellen                               | ✅  |
| `drivers`                  | Fahrerstammdaten                            | ✅  |
| `driver_shifts`            | Fahrerschichten                             | ✅  |
| `vehicles`                 | Fahrzeugflotte                              | ✅  |
| `invoices`                 | Rechnungen                                  | ✅  |

### Partner & Communication

| Tabelle                   | Zweck                   | RLS |
| ------------------------- | ----------------------- | --- |
| `partner_connections`     | Partner-Verknüpfungen   | ✅  |
| `partner_bookings`        | Partner-Buchungen       | ✅  |
| `partner_booking_history` | Partner-Historie        | ✅  |
| `partner_messages`        | Partner-Nachrichten     | ✅  |
| `communication_log`       | Kommunikationsprotokoll | ✅  |

### Finance & Documents

| Tabelle            | Zweck               | RLS |
| ------------------ | ------------------- | --- |
| `cashbook_entries` | Kassenbuch-Einträge | ✅  |
| `documents`        | Dokumente           | ✅  |
| `activity_log`     | Aktivitätsprotokoll | ✅  |

### Wiki/Knowledge Base

| Tabelle                  | Zweck                   | RLS |
| ------------------------ | ----------------------- | --- |
| `wiki_documents`         | Wiki-Dokumente          | ✅  |
| `wiki_document_versions` | Versionierung           | ✅  |
| `wiki_tags`              | Tags                    | ✅  |
| `wiki_document_tags`     | Tag-Zuordnung           | ✅  |
| `wiki_changelog`         | Wiki-Änderungsprotokoll | ✅  |

### System Tables

| Tabelle               | Zweck                | RLS |
| --------------------- | -------------------- | --- |
| `team_invitations`    | Team-Einladungen     | ✅  |
| `contact_requests`    | Kontaktanfragen      | ✅  |
| `widget_settings`     | Widget-Konfiguration | ✅  |
| `subscription_events` | Abo-Events           | ✅  |

---

## 🔐 Edge Functions

### ✅ send-email (AKTIV)

```typescript
// Endpoint: /functions/v1/send-email
// JWT-Verifizierung: ✅ Aktiviert
// Erstellt: 2025-02-07

// Funktionalität:
- Empfängt EmailRequest (to, subject, html, from?, attachments?)
- Verwendet RESEND_API_KEY aus Secrets
- CORS-Headers konfiguriert
- Sendet über Resend API
```

**Konfiguration:**

- `verify_jwt: true` ✅
- `status: ACTIVE`
- Integration: Resend.com API

### ⚠️ secrets-dumper-temp (PROBLEM)

```
// Status: ACTIVE aber Bundle nicht abrufbar
// JWT-Verifizierung: ❌ DEAKTIVIERT (Sicherheitsrisiko!)
// Name: "Secrets Dumper Temp"
```

**⚠️ WARNUNG:** Diese Funktion hat:

1. Keine JWT-Verifizierung (`verify_jwt: false`)
2. Namen der auf Secrets-Zugriff hindeutet
3. Bundle kann nicht abgerufen werden (möglicherweise manuell deployed)

**EMPFEHLUNG:** Diese Funktion sofort prüfen und ggf. löschen!

---

## 🔧 Installierte Extensions

| Extension            | Zweck                      | Status   |
| -------------------- | -------------------------- | -------- |
| `plpgsql`            | PL/pgSQL Prozedursprache   | ✅ Kern  |
| `supabase_vault`     | Secrets-Management         | ✅ Aktiv |
| `uuid-ossp`          | UUID-Generierung           | ✅ Aktiv |
| `pgcrypto`           | Kryptografische Funktionen | ✅ Aktiv |
| `pg_stat_statements` | Query-Performance-Tracking | ✅ Aktiv |
| `pg_graphql`         | GraphQL-API                | ✅ Aktiv |

### Empfohlene Extensions (nicht installiert)

```sql
-- Für Volltextsuche:
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Für geografische Daten (Routing):
CREATE EXTENSION IF NOT EXISTS postgis;
```

---

## 🚨 Security Advisors (41 Issues)

### 🔴 KRITISCH: function_search_path_mutable (3 Funktionen)

Diese Funktionen haben unsichere `search_path` Einstellungen:

| Funktion                    | Remediation                |
| --------------------------- | -------------------------- |
| `get_dashboard_stats`       | `SET search_path = public` |
| `check_subscription_active` | `SET search_path = public` |
| `create_master_admin`       | `SET search_path = public` |

**Fix SQL:**

```sql
-- Für jede Funktion:
ALTER FUNCTION public.get_dashboard_stats() SET search_path = public;
ALTER FUNCTION public.check_subscription_active() SET search_path = public;
ALTER FUNCTION public.create_master_admin() SET search_path = public;
```

### 🔴 KRITISCH: auth_leaked_password_protection (DEAKTIVIERT)

Supabase's Leaked Password Protection ist deaktiviert. Aktivieren Sie dies im Dashboard:

- **Settings → Authentication → Security → Enable Leaked Password Protection**

### 🟡 WARNUNG: auth_allow_anonymous_sign_ins (37 Policies)

Diese RLS Policies erlauben `anon` (unauthentifizierte) Zugriffe:

**Betroffene Tabellen:**

- `activity_log` (2 Policies)
- `booking_history` (4 Policies)
- `bookings` (4 Policies)
- `companies` (1 Policy)
- `customers` (4 Policies)
- `drivers` (4 Policies)
- `invoices` (4 Policies)
- `profiles` (4 Policies)
- `vehicles` (4 Policies)
- `wiki_changelog` (1 Policy)
- `wiki_document_versions` (1 Policy)
- `wiki_documents` (1 Policy)
- `wiki_tags` (1 Policy)
- `storage.objects` (2 Policies)

**Hinweis:** Dies ist nur ein Problem wenn Anonymous Sign-Ins aktiviert sind. Prüfen Sie:

- **Settings → Authentication → User Signups → Enable Anonymous Sign-Ins**

---

## ⚡ Performance Advisors (100+ Issues)

### 🔴 Unindexed Foreign Keys (34 Tabellen)

Fehlende Indizes auf Foreign Key Spalten verlangsamen JOINs und DELETE-Operationen:

```sql
-- Höchste Priorität (häufig gejoined):
CREATE INDEX IF NOT EXISTS idx_bookings_company_id ON bookings(company_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_driver_id ON bookings(driver_id);
CREATE INDEX IF NOT EXISTS idx_bookings_vehicle_id ON bookings(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_customers_company_id ON customers(company_id);
CREATE INDEX IF NOT EXISTS idx_drivers_company_id ON drivers(company_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_company_id ON vehicles(company_id);
CREATE INDEX IF NOT EXISTS idx_invoices_company_id ON invoices(company_id);
CREATE INDEX IF NOT EXISTS idx_invoices_booking_id ON invoices(booking_id);
CREATE INDEX IF NOT EXISTS idx_profiles_company_id ON profiles(company_id);

-- Weitere (34 insgesamt):
-- booking_requests (4), cashbook_entries (2), communication_log,
-- customer_contact_persons, customer_cost_centers, documents,
-- partner_* tables, team_invitations, user_companies, wiki_*
```

### 🟡 RLS Initplan Optimization (25+ Policies)

Diese Policies evaluieren `auth.uid()` pro Zeile statt einmal pro Query:

**Falsch:**

```sql
USING (user_id = auth.uid())
```

**Richtig (50-100x schneller):**

```sql
USING (user_id = (SELECT auth.uid()))
```

**Betroffene Tabellen:**

- `profiles` (4 Policies)
- `driver_shifts` (3 Policies)
- `documents` (3 Policies)
- `customer_accounts` (3 Policies)
- `booking_requests` (mehrere)
- ... und weitere

### 🟡 Multiple Permissive Policies (60+ Fälle)

Mehrere `PERMISSIVE` Policies auf der gleichen Tabelle/Rolle werden mit OR kombiniert, was unbeabsichtigte Zugriffsrechte erzeugen kann.

**Betroffene Tabellen:**

- `booking_requests` (5 Policies)
- `bookings` (mehrere)
- `companies`
- `contact_requests`
- `customer_accounts`
- `documents`
- `driver_shifts`
- `profiles`
- `user_companies`

**Empfehlung:** Policies konsolidieren oder zu `RESTRICTIVE` ändern.

### 🟢 Unused Indexes (30+)

Automatisch erstellte Indizes die nicht genutzt werden. Niedrige Priorität, aber können entfernt werden um Speicher zu sparen.

---

## 📋 Migrations History (13 Migrations)

| Timestamp      | Name                           | Beschreibung            |
| -------------- | ------------------------------ | ----------------------- |
| 20251125175232 | add_company_id                 | company_id zu profiles  |
| 20251125190000 | add_customer_company_id        | company_id zu customers |
| 20251125192700 | add_partner_system             | Partner-Tabellen        |
| 20251126221424 | create_wiki_tables             | Wiki-System             |
| 20251126221651 | add_invoice_number_to_invoices | Rechnungsnummern        |
| 20251126230139 | add_booking_history            | Booking-Historie        |
| 20251127115251 | add_customer_contact_persons   | Kontaktpersonen         |
| 20251127125549 | add_price_fixed_field          | Festpreis-Feld          |
| 20251127184927 | add_cashbook                   | Kassenbuch              |
| 20251128120015 | add_customer_cost_centers      | Kostenstellen           |
| 20251129164814 | fix_profiles_schema            | Schema-Fix              |
| 20251206111000 | add_booking_requests           | Buchungsanfragen        |
| 20251207192700 | add_widgets_table              | Widget-Settings         |

---

## 🎯 Priorisierte Aktionsliste

### ✅ ERLEDIGT (Session 14)

1. ~~**function search_path für 3 Funktionen fixen**~~ → Funktionen existieren nicht mehr, alle public-Funktionen haben bereits korrekte search_path
2. ~~**6 Foreign Key Indizes erstellen**~~ → Migration `add_missing_foreign_key_indexes` angewendet
3. ~~**7 RLS Policies auf (SELECT auth.uid()) optimieren**~~ → Migration `optimize_rls_initplan_policies` angewendet

### 🔴 Sofort (Sicherheit - manuell im Dashboard)

1. **secrets-dumper-temp Edge Function prüfen/löschen** → Supabase Dashboard → Edge Functions
2. **Leaked Password Protection aktivieren** → Settings → Authentication → Security

### 🟡 Mittelfristig (Clean-up)

3. **Multiple Permissive Policies konsolidieren** → Niedrige Priorität, funktional OK
4. **Ungenutzte Indizes prüfen** → Nur wenn Speicherplatz knapp wird

---

## 📞 Weiterführende Links

- [Supabase Dashboard](https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn)
- [Security Advisors](https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/advisors/security)
- [Performance Advisors](https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/advisors/performance)
- [Edge Functions](https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/functions)
