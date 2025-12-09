# 🔐 JWT Keys Activation Checklist - Supabase Dashboard

**Projekt:** MyDispatch (ykfufejycdgwonrlbhzn)
**Region:** Frankfurt (eu-central-1)
**Datum:** 09.12.2025
**Durchgeführt von:** [Your Name]

---

## 📋 PRE-ACTIVATION CHECKLIST

- [ ] **Database Backup gemacht**

  - Navigiere zu: **Backups** → **Create backup**
  - Stelle sicher, dass Backup erfolgreich erstellt wurde
  - Notiere Backup-ID: `________________`

- [ ] **Staging/Development getestet**

  - Teste auf Non-Production environment zuerst (falls vorhanden)
  - Stelle sicher, dass alle Auth-Tests grün sind

- [ ] **Team benachrichtigt**

  - Slack: #mysdispatch-dev oder Team-Channel
  - Nachricht: "JWT Key Migration wird durchgeführt um [Zeit] UTC"
  - Gib Link zu diesem Dokument

- [ ] **Monitoring aktiv**

  - Öffne: **Settings → Logs** in neuem Tab
  - Filtere auf: **Service: Auth**
  - Halte Auge auf Errors während Migration

- [ ] **Rollback-Plan parat**
  - Falls Fehler: Alte HS256 Key wieder aktivieren
  - Dokumentation: siehe JWT_KEYS_MIGRATION_GUIDE.md

---

## ✅ SCHRITT 1: Standby ECC Key aktivieren

### 🔗 Navigation

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/token-signing
2. Oder: **Dashboard → Authentication → JWT Auth → Token Signing**

### 📍 Lokalisierung des Keys

Auf der Seite solltest du sehen:

```
┌─ JWT Signing Keys ────────────────────┐
│                                       │
│ Current Key:                          │
│ • ID: d2e565e5-f70a-4236-aa76...     │
│ • Type: Legacy HS256 (Shared Secret) │
│ • Status: [Revoke] [More]           │
│                                       │
│ Standby Key:                          │
│ • ID: cfd5bd70-8dfa-4f30-ae4a...     │
│ • Type: ECC (P-256)                  │
│ • Status: [Activate] [More]          │
│                                       │
└───────────────────────────────────────┘
```

### ⚙️ Activation durchführen

1. **Klicke auf "Activate" Button** beim Standby Key (ECC P-256)

   ```
   ┌────────────────────────────────┐
   │  Activate Standby Key?         │
   │                                │
   │  This will make this key the   │
   │  new current key. Existing     │
   │  tokens will continue to work. │
   │                                │
   │  [Cancel] [Activate]           │
   └────────────────────────────────┘
   ```

2. **Bestätige Dialog mit "Activate"**

3. **Warte auf Success-Message**
   ```
   ✅ Key activated successfully
   ```

### ✔️ Verifizierung

Nach erfolgreichem Klick sollte:

- [ ] **Current Key** jetzt `cfd5bd70-8dfa-4f30-ae4a-23f589124cfb` sein (ECC P-256)
- [ ] **Standby Key** jetzt `d2e565e5-f70a-4236-aa76-0f9464c07972` sein (Legacy HS256)
- [ ] Keine Error-Meldungen im Dashboard
- [ ] **Logs** zeigen keine Auth-Fehler (Filter: "Service: Auth")

### 📝 Notizen

```
Zeit: ______________________
Durchgeführt von: ______________________
Beobachtungen: ________________________
Status: ☐ Erfolgreich ☐ Fehler
```

---

## ⏳ SCHRITT 2: Warten auf Token-Ablauf

**Dauer:** 24-48 Stunden

### Warum warten?

- Alte JWT Tokens wurden mit HS256 signiert
- Diese Tokens sind noch gültig für bis zu 1 Stunde (TTL)
- Wenn wir Legacy Key sofort widerrufen → alte Tokens ungültig → Logout aller User
- **Mit Wartezeit:** Alte Tokens verfallen natürlich → reibungsloser Übergang

### Was während Wartezeit überwachen

- [ ] **Alle Features funktionieren normal**

  - Teste: Login, Booking erstellen, Payment, Chat, etc.
  - Stelle sicher: **Keine Auth-Fehler** treten auf

- [ ] **Logs überwachen**

  - Navigiere zu: **Settings → Logs**
  - Filter: **Service: Auth**
  - Suche nach: Fehler wie "Invalid JWT signature"
  - **Sollte leer sein** (TTL-Fehler sind normal)

- [ ] **User Activity normal**
  - Kontrolliere: Analytics / Activity Dashboard
  - Sollte keine Upticks in Error-Rates geben

### 📅 Wartezeit-Planung

**Empfohlene Timing:**

- Aktiviere Key: **Montag 10:00 UTC**
- Revoke alte Key: **Mittwoch 10:00 UTC** (48h später)
- Alternativ: **Freitag vor Weekend** (für Notfalls-Monitoring)

```
Mo 10:00 ────── Activate ECC ──────────────── Mi 10:00 ──── Revoke HS256
      ↑                                              ↑
   Beobachte                                    Beobachte
   24-48h lang                               Weitere 2h lang
```

### ✔️ Checkliste für Wartezeit

- [ ] **24h sind vergangen** seit Aktivierung
- [ ] **Logs sauber** (keine neuen Auth-Fehler)
- [ ] **Team feedback** - keine User-Beschwerden
- [ ] **Test-Booking erfolgreich** durchgeführt
- [ ] **Payment-Test erfolgreich** (wenn aktiviert)

---

## ✅ SCHRITT 3: Legacy HS256 Key widerrufen

### 🔗 Navigation

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/token-signing
2. Oder: **Dashboard → Authentication → JWT Auth → Token Signing**

### ⚙️ Revocation durchführen

1. **Finde den Standby Key** (ehemals Legacy HS256)

   ```
   ┌─ JWT Signing Keys ────────────────────┐
   │                                       │
   │ Current Key:                          │
   │ • ID: cfd5bd70-8dfa-4f30-ae4a...     │
   │ • Type: ECC (P-256)                  │
   │ • Status: [Revoke] [More]           │
   │                                       │
   │ Standby Key:                          │
   │ • ID: d2e565e5-f70a-4236-aa76...     │
   │ • Type: Legacy HS256 ⚠️              │
   │ • Status: [Activate] [Revoke]        │
   │                                       │
   └───────────────────────────────────────┘
   ```

2. **Klicke auf "Revoke" Button** beim Legacy HS256 Key

   ```
   ┌────────────────────────────────┐
   │  Revoke Key?                   │
   │                                │
   │  WARNING: This will revoke     │
   │  the HS256 key immediately.    │
   │  Any new tokens cannot be      │
   │  verified with this key.       │
   │                                │
   │  This action cannot be undone! │
   │                                │
   │  [Cancel] [Revoke]             │
   └────────────────────────────────┘
   ```

3. **Bestätige Dialog mit "Revoke"**
   - Nur EINE Key sollte es geben danach!
   - ✅ **Maximale Sicherheit erreicht**

### ✔️ Verifizierung

Nach erfolgreichem Revoke:

- [ ] **Nur noch ECC Key** sichtbar im Dashboard
- [ ] **Kein Legacy HS256 Key** mehr vorhanden
- [ ] **Current Key:** `cfd5bd70-8dfa-4f30-ae4a-23f589124cfb` (ECC P-256)
- [ ] **Algorithm:** ES256
- [ ] Keine Error-Meldungen

### 📝 Notizen

```
Zeit: ______________________
Durchgeführt von: ______________________
Beobachtungen: ________________________
Status: ☐ Erfolgreich ☐ Fehler
```

---

## 🔄 SCHRITT 4 (Optional): Neue API Keys migrieren

**Status:** Optional (für zukünftige Projekte)

### 🔗 Navigation

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/settings/api
2. Oder: **Dashboard → Settings → API → API Keys**

### 📋 Verfügbare Keys

Du solltest sehen:

```
API Keys
├─ Publishable Keys (neu)
│  └─ sb_publishable_... (Copy)
│
├─ Service Keys (neu)
│  └─ sb_secret_... (Copy)
│
├─ Legacy Keys (alt)
│  ├─ anon (JWT) → NEXT_PUBLIC_SUPABASE_ANON_KEY
│  └─ service_role (JWT) → SUPABASE_SERVICE_ROLE_KEY
```

### 📝 Migrationsprozess (Falls gemacht)

**Wenn du später auf neue Keys wechseln möchtest:**

1. Kopiere neue Publishable Key (sb*publishable*...)
2. Kopiere neue Secret Key (sb*secret*...)
3. Aktualisiere `.env.local`:
   ```bash
   # ALT → NEU
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   ```
4. Teste alle Features
5. Deploy
6. Nach 48h: Alte JWT-Keys deaktivieren

**Für jetzt:** Überspringe diesen Schritt, konzentriere dich auf JWT Keys!

---

## ✅ POST-MIGRATION CHECKLIST

- [ ] **Aktivierung erfolgreich**

  - ECC P-256 Key ist Current Key
  - Legacy HS256 ist widerrufen

- [ ] **Alle Tests bestanden**

  - Login ✓
  - Signup ✓
  - Password Reset ✓
  - OAuth (Google/GitHub) ✓
  - Booking erstellen ✓
  - Payment (Stripe) ✓
  - Real-time (WebSocket) ✓

- [ ] **Performance normal**

  - Keine neuen Slow Queries
  - No increase in API errors
  - Response times unchanged

- [ ] **Logs sauber**

  - Keine Auth-Token-Fehler
  - Keine "Invalid JWT" Meldungen
  - Keine "Key revocation" Errors

- [ ] **Team Update**

  - Slack: "JWT Key Migration ✅ Complete"
  - Dokumentation geteilt
  - Alle auf dem neuesten Stand

- [ ] **Dokumentation aktualisiert**
  - Dieser Checklist: Status → "✅ Complete"
  - JWT_KEYS_MIGRATION_GUIDE.md: Updated
  - Team Wiki: Linked

---

## 🆘 TROUBLESHOOTING

### Problem: "Invalid JWT signature" nach Aktivierung

**Lösung:**

1. Warten Sie 24h für TTL-Ablauf
2. Falls sofort kritisch: Alte Key wieder aktivieren
3. Kontaktiere Supabase Support

### Problem: Einige User können nicht einloggen

**Lösung:**

1. Überprüfe Logs: **Settings → Logs → Auth**
2. Wenn "JWT mismatch" → Wahrscheinlich TTL Problem (NORMAL)
3. Warte 24h, sollte sich selbst auflösen

### Problem: Alte Tokens funktionieren nach Revoke nicht mehr

**Erwartet:** Ja! Das ist Absicht.

- Revoke = Sofortiges Ungültig-Machen aller Tokens
- User müssen sich neu anmelden
- **Normal bei Major Security Updates**

**Lösung:**

- Informiere User von Maintenance
- Sie loggen sich automatisch wieder ein
- Normale Auth Flow greift

### Problem: Can't rollback nach Revoke

**Leider wahr:** Revoke kann nicht rückgängig gemacht werden.

**Lösung:**

1. Kontaktiere Supabase Support sofort
2. Generiere neue HS256 Key im Dashboard
3. Aktiviere neue Key
4. Führe wieder durch diesen Prozess durch

---

## 📞 SUPPORT CONTACTS

- **Supabase Dashboard:** https://supabase.com/dashboard
- **Supabase Status:** https://status.supabase.com
- **Discord:** https://discord.gg/supabase
- **Documentation:** https://supabase.com/docs/learn/auth-deep-dive/jwts

---

## 📝 COMPLETION LOG

| Phase                | Status | Zeit    | Notizen |
| -------------------- | ------ | ------- | ------- |
| Backup gemacht       | ☐      | **_:_** |         |
| Step 1: Activate     | ☐      | **_:_** |         |
| Wartezeit (24-48h)   | ☐      |         |         |
| Step 2: Revoke       | ☐      | **_:_** |         |
| Post-Migration Tests | ☐      | **_:_** |         |
| Team benachrichtigt  | ☐      | **_:_** |         |
| **COMPLETED**        | ☐      | **_:_** |         |

---

**Dokumentation generiert:** 09.12.2025
**Version:** 1.0.0
**Status:** 🟢 Ready to execute
