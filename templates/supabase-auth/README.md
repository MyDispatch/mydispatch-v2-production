# Supabase Auth E-Mail Templates

## Übersicht

Diese Vorlagen sind für das MyDispatch Supabase-Projekt konfiguriert.

**Supabase Projekt:** ykfufejycdgwonrlbhzn (Frankfurt/eu-central-1)

## SMTP Konfiguration (bereits eingerichtet)

| Einstellung | Wert |
|-------------|------|
| Host | smtp.resend.com |
| Port | 465 |
| Username | resend |
| Sender Email | noreply@send.nexify-automate.com |
| Sender Name | MyDispatch \| Dispositions-Software für Taxi, Mietwagen & Chauffeur |

## Templates

### Auth Templates

| Template | Datei | Beschreibung |
|----------|-------|--------------|
| Confirm sign up | confirm-signup.html | E-Mail-Bestätigung nach Registrierung |
| Invite user | invite-user.html | Team-Einladungen |
| Magic link | magic-link.html | Passwortlose Anmeldung |
| Change email address | change-email.html | E-Mail-Adresse ändern |
| Reset password | reset-password.html | Passwort zurücksetzen |
| Reauthentication | reauthentication.html | Sensible Aktionen bestätigen |

### Security Templates

| Template | Datei | Beschreibung |
|----------|-------|--------------|
| Password changed | password-changed.html | Passwort wurde geändert |
| Email address changed | email-address-changed.html | E-Mail wurde geändert |
| Phone number changed | phone-number-changed.html | Telefonnummer wurde geändert |
| Identity linked | identity-linked.html | OAuth verknüpft |
| Identity unlinked | identity-unlinked.html | OAuth entfernt |
| MFA added | mfa-added.html | 2FA aktiviert |
| MFA removed | mfa-removed.html | 2FA deaktiviert |

## Installation im Supabase Dashboard

1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/templates

2. Für jedes Template:
   - Klicke auf "Edit" beim entsprechenden Template
   - Lösche den vorhandenen HTML-Inhalt
   - Kopiere den gesamten Inhalt der entsprechenden .html Datei
   - Setze den Subject aus subjects.json
   - Klicke auf "Save"

3. Teste die Templates mit dem "Send test email" Button

## Variablen

Supabase ersetzt automatisch diese Variablen:

| Variable | Beschreibung |
|----------|--------------|
| `{{ .ConfirmationURL }}` | Bestätigungs-Link |
| `{{ .Email }}` | E-Mail-Adresse des Users |
| `{{ .Token }}` | Token (für OTP) |
| `{{ .TokenHash }}` | Token Hash |
| `{{ .SiteURL }}` | Site URL |

## Branding

- **Logo:** https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png
- **Firma:** MyDispatch
- **Website:** https://www.my-dispatch.de
- **Kontakt:** info@my-dispatch.de
- **Telefon:** +49 170 8004423

---

*Generiert am: 2025-12-09T12:52:44.765Z*
