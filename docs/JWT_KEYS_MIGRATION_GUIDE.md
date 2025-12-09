# 🔐 JWT Keys Migration Guide - MyDispatch

**Status:** Session 15 | December 9, 2025
**Projekt:** ykfufejycdgwonrlbhzn (Frankfurt/eu-central-1)
**Priorität:** CRITICAL (Security Update)

---

## 📋 Übersicht

Dieser Guide dokumentiert die Migration von **Legacy HS256 JWT Secret** zu den neuen **ECC (P-256) JWT Signing Keys** für erhöhte Sicherheit.

### Aktueller Status

| Parameter            | Wert                                                                                       | Status                          |
| -------------------- | ------------------------------------------------------------------------------------------ | ------------------------------- |
| **Current Key**      | d2e565e5-f70a-4236-aa76-0f9464c07972                                                       | 🔴 Legacy HS256 (Shared Secret) |
| **Standby Key**      | cfd5bd70-8dfa-4f30-ae4a-23f589124cfb                                                       | 🟢 ECC (P-256) - READY          |
| **JWT Secret**       | `qA/FVx0XbRVj1BeNr0ZfX6oTcvhTaKs4S9NUcJBa6PBUr2Ec6/lFJiNDE3p6OnzgE421MyIaGlF9Q8f8rduxYw==` | ⚠️ Still in use                 |
| **Access Token TTL** | 3600 seconds (1 hour)                                                                      | ✅ Optimal                      |

---

## 🔄 Migration Steps (Manuelle Durchführung)

### ✅ SCHRITT 1: Standby ECC Key aktivieren

**Ort:** https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/token-signing

1. Navigiere zu: **Authentication → JWT Auth → Token Signing**
2. Finde Standby Key: `cfd5bd70-8dfa-4f30-ae4a-23f589124cfb` (ECC P-256)
3. Klicke auf **"Activate"** Button
4. Bestätige: "This will make this key the new current key"

**Auswirkung:**

- Standby Key wird zu **Current Key**
- Legacy HS256 wird zu **Standby Key** (für Rollback)
- Neue JWTs werden mit ECC signiert

---

### ✅ SCHRITT 2: Legacy Key rotieren & widerrufen

**Warten:** 24-48 Stunden nach Schritt 1

Das System braucht Zeit, bis alte Tokens abgelaufen sind.

1. Navigiere zu: **Authentication → JWT Auth → Token Signing**
2. Finde den alten Standby Key (ehemals Legacy HS256)
3. Klicke auf **"Revoke"** Button
4. Bestätige: "This will invalidate all tokens signed with this key"

**Auswirkung:**

- Legacy HS256 wird komplett gelöscht
- Nur noch ECC Keys im System
- ✅ Maximale Sicherheit erreicht

---

### ✅ SCHRITT 3: API Keys auf publishable/secret migrieren

**Status:** OPTIONAL (Empfohlen für neue Projekte)

**Vorteile der neuen API Keys:**

- ✅ Bessere Sicherheit (nicht mehr JWT-basiert)
- ✅ Unabhängige Rotation möglich
- ✅ Zukünftig von Supabase empfohlen

**Ort:** https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/settings/api

Aktuell verwendet:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = JWT (basiert auf Legacy Secret)
- `SUPABASE_SERVICE_ROLE_KEY` = JWT (basiert auf Legacy Secret)

Nach Migration:

- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = Publishable Key (neue Struktur)
- `SUPABASE_SECRET_KEY` = Secret Key (neue Struktur)

**Migrationsprozess:**

1. Öffne: **Settings → API → API Keys**
2. Kopiere neue Publishable Keys
3. Kopiere neue Secret Keys
4. Aktualisiere `.env.local` (siehe unten)
5. Teste alle Features gründlich
6. Deploy zu Production
7. Nach 48h: Alte JWT-basierte Keys deaktivieren

---

## 🛠️ Code-Änderungen erforderlich

### `.env.local` Update nach Schritt 3

```bash
# ❌ ALT (JWT-basiert, Shared Secret)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ✅ NEU (Publishable/Secret Keys)
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
```

### Supabase Client bleiben GLEICH

**Gute Nachricht:** Du musst den Client Code NICHT ändern!

```typescript
// ✅ Funktioniert mit BEIDEN Key-Typen
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  // oder neu: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  return createSupabaseServerClient(url, key, {
    /* ... */
  })
}
```

---

## 🔒 Sicherheits-Checklist

- [ ] **Schritt 1 abgeschlossen:** Standby ECC Key aktiviert
- [ ] **24-48h gewartet:** Ausreichend Zeit für Token-Ablauf
- [ ] **Schritt 2 abgeschlossen:** Legacy HS256 Key widerrufen
- [ ] **Logs überprüft:** Keine Auth-Fehler nach Migration
- [ ] **Alle Features getestet:** Login, Booking, Payment, etc.
- [ ] **Monitoring aktiv:** Sentry, DataDog, oder ähnliches
- [ ] **Team benachrichtigt:** Alle Entwickler über Änderung informiert
- [ ] **Dokumentation aktualisiert:** Diese Anleitung geteilt

---

## ⚠️ Rollback-Plan (Falls Probleme)

**Wenn innerhalb von 48h Fehler auftreten:**

1. Öffne: **Authentication → JWT Auth → Token Signing**
2. Aktiviere den Standby Key (alten HS256 zurück)
3. Alle neuen Requests verwenden wieder Legacy Key
4. Behebe Probleme
5. Versuche erneut

**Wichtig:** Nach 48h ist Rollback nicht möglich (Key gelöscht).

---

## 📊 Vergleich: HS256 vs. ECC (P-256)

| Aspekt                  | HS256 (Legacy)                    | ECC P-256 (Neu)             |
| ----------------------- | --------------------------------- | --------------------------- |
| **Algorithmus**         | Symmetric (Shared Secret)         | Asymmetric (Elliptic Curve) |
| **Schlüssellänge**      | 256 Bit                           | 256 Bit                     |
| **Sicherheit**          | Gut (aber 2000er)                 | Ausgezeichnet (modern)      |
| **Performance**         | Sehr schnell                      | Schnell (minimal Overhead)  |
| **Best Practice**       | Legacy (deprecated)               | Empfohlen (Zukunft)         |
| **Rotation**            | Komplex (ganzes Secret betroffen) | Einfach (individuelle Keys) |
| **Supabase-Empfehlung** | ⏹️ Ausphase                       | ✅ Standard                 |

---

## 🔍 Verifizierung nach Migration

### JWT Header prüfen

```bash
# Alten Token decodieren (vor Migration)
# Header: {"alg": "HS256", "typ": "JWT"}

# Neuen Token decodieren (nach Migration)
# Header: {"alg": "ES256", "typ": "JWT"}
```

### Supabase Dashboard prüfen

1. Gehe zu: **Authentication → Settings → JWT**
2. **Current Key** sollte jetzt: `cfd5bd70-8dfa-4f30-ae4a-23f589124cfb` sein
3. **Algo** sollte: `ES256 (ECC P-256)` sein
4. **Legacy Key** sollte gelöscht sein

### Logs prüfen

```bash
# Supabase Dashboard → Settings → Logs
# Service: Auth → Filter auf Errors

# Sollte KEINE auth-Token-Fehler geben:
# "Invalid JWT signature"
# "Token expired" (normal)
```

---

## 📞 Support & Kontakt

- **Supabase Docs:** https://supabase.com/docs/learn/auth-deep-dive/jwts
- **GitHub Issues:** https://github.com/supabase/supabase/discussions
- **Discord:** Supabase Community

---

## 📝 Changelog

| Datum      | Version | Änderung                                      |
| ---------- | ------- | --------------------------------------------- |
| 09.12.2025 | 1.0.0   | Initial - HS256 → ECC (P-256) Migration Guide |
