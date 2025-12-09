/**
 * SUPABASE E-MAIL TEMPLATES GENERATOR
 * ====================================
 * Generiert alle E-Mail-Templates als HTML-Dateien
 *
 * Ausführen: npx tsx scripts/generate-email-templates.ts
 */

import * as fs from 'fs'
import * as path from 'path'
import {
  EMAIL_TEMPLATES,
  generateSupabaseEmailTemplate,
  MYDISPATCH_BRANDING,
} from '../config/supabase-email-templates'

const OUTPUT_DIR = path.join(process.cwd(), 'templates', 'supabase-auth')

async function generateTemplates() {
  console.log('🚀 Generiere Supabase E-Mail Templates...\n')

  // Erstelle Output-Verzeichnis
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }

  // Generiere HTML für jedes Template
  for (const [_key, config] of Object.entries(EMAIL_TEMPLATES)) {
    const html = generateSupabaseEmailTemplate(config)
    const filename = `${config.id}.html`
    const filepath = path.join(OUTPUT_DIR, filename)

    fs.writeFileSync(filepath, html, 'utf-8')
    console.log(`  ✅ ${config.name} → ${filename}`)
  }

  // Generiere README mit Anleitung
  const readme = generateReadme()
  fs.writeFileSync(path.join(OUTPUT_DIR, 'README.md'), readme, 'utf-8')
  console.log(`  📄 README.md generiert`)

  // Generiere Subjects-Mapping für Supabase
  const subjects = generateSubjectsMapping()
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'subjects.json'),
    JSON.stringify(subjects, null, 2),
    'utf-8'
  )
  console.log(`  📋 subjects.json generiert`)

  console.log(`\n✅ Alle Templates generiert in: ${OUTPUT_DIR}`)
  console.log('\n📌 Nächste Schritte:')
  console.log(
    '   1. Öffne https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/templates'
  )
  console.log('   2. Kopiere den HTML-Inhalt jeder Datei in das entsprechende Template')
  console.log('   3. Setze den Subject für jedes Template aus subjects.json')
}

function generateSubjectsMapping(): Record<string, { name: string; subject: string }> {
  const mapping: Record<string, { name: string; subject: string }> = {}

  for (const [_key, config] of Object.entries(EMAIL_TEMPLATES)) {
    mapping[config.id] = {
      name: config.name,
      subject: config.subject,
    }
  }

  return mapping
}

function generateReadme(): string {
  return `# Supabase Auth E-Mail Templates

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
| Sender Name | MyDispatch \\| Dispositions-Software für Taxi, Mietwagen & Chauffeur |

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
| \`{{ .ConfirmationURL }}\` | Bestätigungs-Link |
| \`{{ .Email }}\` | E-Mail-Adresse des Users |
| \`{{ .Token }}\` | Token (für OTP) |
| \`{{ .TokenHash }}\` | Token Hash |
| \`{{ .SiteURL }}\` | Site URL |

## Branding

- **Logo:** ${MYDISPATCH_BRANDING.logoUrl}
- **Firma:** ${MYDISPATCH_BRANDING.companyName}
- **Website:** ${MYDISPATCH_BRANDING.websiteUrl}
- **Kontakt:** ${MYDISPATCH_BRANDING.email}
- **Telefon:** ${MYDISPATCH_BRANDING.phone}

---

*Generiert am: ${new Date().toISOString()}*
`
}

// Ausführen
generateTemplates().catch(console.error)
