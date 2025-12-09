/**
 * SUPABASE E-MAIL TEMPLATES KONFIGURATION
 * ========================================
 *
 * Diese Datei enthält alle E-Mail-Templates für Supabase Auth.
 *
 * SMTP KONFIGURATION (Resend):
 * - Host: smtp.resend.com
 * - Port: 465
 * - Username: resend
 * - Sender Email: noreply@send.nexify-automate.com
 * - Sender Name: MyDispatch | Dispositions-Software für Taxi, Mietwagen & Chauffeur
 *
 * HINWEIS: Diese Templates müssen manuell in Supabase Dashboard unter
 * https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/templates
 * hinterlegt werden.
 */

export interface EmailTemplateConfig {
  id: string
  name: string
  description: string
  subject: string
  previewText: string
  headline: string
  bodyText: string[]
  buttonText: string
  buttonVariable: string
  footerNote?: string
}

// MyDispatch Branding
export const MYDISPATCH_BRANDING = {
  logoUrl:
    'https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png',
  companyName: 'MyDispatch',
  websiteUrl: 'https://www.my-dispatch.de',
  legalEntity: 'RideHub Solutions (Einzelunternehmen)',
  owner: 'Ibrahim SIMSEK',
  address: 'Ensbachmühle 4, 94571 Schaufling, DE',
  phone: '+49 170 8004423',
  email: 'info@my-dispatch.de',
  copyright: '© 2025 RideHub Solutions. Alle Rechte vorbehalten.',
}

// Template Definitionen
export const EMAIL_TEMPLATES: Record<string, EmailTemplateConfig> = {
  // ============================================
  // AUTH TEMPLATES
  // ============================================

  confirmSignup: {
    id: 'confirm-signup',
    name: 'Confirm sign up',
    description: 'Ask users to confirm their email address after signing up',
    subject: 'E-Mail-Adresse bestätigen – MyDispatch',
    previewText: 'Bitte bestätige deine Registrierung bei MyDispatch.',
    headline: 'Willkommen an Bord!',
    bodyText: [
      'Hallo,',
      'vielen Dank für deine Registrierung bei <strong>MyDispatch</strong>.',
      'Deine moderne Cloud-Software für Taxi, Mietwagen & Chauffeur ist startklar. Um deine Flotte sicher zu verwalten, bestätige bitte kurz, dass diese E-Mail-Adresse dir gehört.',
    ],
    buttonText: 'E-Mail jetzt bestätigen',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote:
      'Du erhältst diese E-Mail, weil du dich bei MyDispatch registriert hast. Wenn dies ein Fehler war, kannst du diese Nachricht ignorieren.',
  },

  inviteUser: {
    id: 'invite-user',
    name: 'Invite user',
    description: "Invite users who don't yet have an account to sign up",
    subject: 'Du wurdest zu MyDispatch eingeladen',
    previewText: 'Du wurdest eingeladen, einem Team bei MyDispatch beizutreten.',
    headline: 'Team-Einladung',
    bodyText: [
      'Hallo,',
      'du wurdest eingeladen, einem Team bei <strong>MyDispatch</strong> beizutreten.',
      'Klicke auf den Button, um dein Konto zu erstellen und dem Team beizutreten.',
    ],
    buttonText: 'Einladung annehmen',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote: 'Wenn du diese Einladung nicht erwartet hast, kannst du diese E-Mail ignorieren.',
  },

  magicLink: {
    id: 'magic-link',
    name: 'Magic link',
    description: 'Allow users to sign in via a one-time link sent to their email',
    subject: 'Dein Login-Link – MyDispatch',
    previewText: 'Klicke auf den Link, um dich bei MyDispatch anzumelden.',
    headline: 'Anmeldung per Link',
    bodyText: [
      'Hallo,',
      'du hast einen Login-Link für <strong>MyDispatch</strong> angefordert.',
      'Klicke auf den Button, um dich sicher anzumelden. Dieser Link ist nur einmal gültig.',
    ],
    buttonText: 'Jetzt anmelden',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote: 'Wenn du keinen Login-Link angefordert hast, kannst du diese E-Mail ignorieren.',
  },

  changeEmail: {
    id: 'change-email',
    name: 'Change email address',
    description: 'Ask users to verify their new email address after changing it',
    subject: 'Neue E-Mail-Adresse bestätigen – MyDispatch',
    previewText: 'Bitte bestätige deine neue E-Mail-Adresse.',
    headline: 'E-Mail-Adresse ändern',
    bodyText: [
      'Hallo,',
      'du hast angefordert, deine E-Mail-Adresse bei <strong>MyDispatch</strong> zu ändern.',
      'Bitte bestätige, dass diese neue E-Mail-Adresse dir gehört.',
    ],
    buttonText: 'E-Mail-Adresse bestätigen',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote:
      'Wenn du diese Änderung nicht angefordert hast, kontaktiere bitte umgehend unseren Support.',
  },

  resetPassword: {
    id: 'reset-password',
    name: 'Reset password',
    description: 'Allow users to reset their password if they forget it',
    subject: 'Passwort zurücksetzen – MyDispatch',
    previewText: 'Setze dein MyDispatch-Passwort zurück.',
    headline: 'Passwort zurücksetzen',
    bodyText: [
      'Hallo,',
      'du hast angefordert, dein Passwort bei <strong>MyDispatch</strong> zurückzusetzen.',
      'Klicke auf den Button, um ein neues Passwort zu erstellen.',
    ],
    buttonText: 'Neues Passwort erstellen',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote:
      'Wenn du kein neues Passwort angefordert hast, kannst du diese E-Mail ignorieren. Dein Passwort bleibt unverändert.',
  },

  reauthentication: {
    id: 'reauthentication',
    name: 'Reauthentication',
    description: 'Ask users to re-authenticate before performing a sensitive action',
    subject: 'Bestätigung erforderlich – MyDispatch',
    previewText: 'Bitte bestätige deine Identität für diese Aktion.',
    headline: 'Bestätigung erforderlich',
    bodyText: [
      'Hallo,',
      'zur Sicherheit benötigen wir eine erneute Bestätigung deiner Identität.',
      'Klicke auf den Button, um diese Aktion zu autorisieren.',
    ],
    buttonText: 'Identität bestätigen',
    buttonVariable: '{{ .ConfirmationURL }}',
    footerNote: 'Wenn du diese Aktion nicht ausgeführt hast, ändere bitte umgehend dein Passwort.',
  },

  // ============================================
  // SECURITY TEMPLATES
  // ============================================

  passwordChanged: {
    id: 'password-changed',
    name: 'Password changed',
    description: 'Notify users when their password has changed',
    subject: 'Dein Passwort wurde geändert – MyDispatch',
    previewText: 'Dein MyDispatch-Passwort wurde erfolgreich geändert.',
    headline: 'Passwort geändert',
    bodyText: [
      'Hallo,',
      'dein Passwort bei <strong>MyDispatch</strong> wurde soeben geändert.',
      'Wenn du diese Änderung vorgenommen hast, ist keine weitere Aktion erforderlich.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support unter info@my-dispatch.de.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
    footerNote:
      'Diese E-Mail wurde automatisch gesendet, um dich über Änderungen an deinem Konto zu informieren.',
  },

  emailAddressChanged: {
    id: 'email-address-changed',
    name: 'Email address changed',
    description: 'Notify users when their email address has changed',
    subject: 'Deine E-Mail-Adresse wurde geändert – MyDispatch',
    previewText: 'Deine MyDispatch E-Mail-Adresse wurde geändert.',
    headline: 'E-Mail-Adresse geändert',
    bodyText: [
      'Hallo,',
      'deine E-Mail-Adresse bei <strong>MyDispatch</strong> wurde soeben geändert.',
      'Wenn du diese Änderung vorgenommen hast, ist keine weitere Aktion erforderlich.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
    footerNote:
      'Diese E-Mail wurde an deine alte E-Mail-Adresse gesendet, um dich über die Änderung zu informieren.',
  },

  phoneNumberChanged: {
    id: 'phone-number-changed',
    name: 'Phone number changed',
    description: 'Notify users when their phone number has changed',
    subject: 'Deine Telefonnummer wurde geändert – MyDispatch',
    previewText: 'Deine MyDispatch Telefonnummer wurde geändert.',
    headline: 'Telefonnummer geändert',
    bodyText: [
      'Hallo,',
      'deine Telefonnummer bei <strong>MyDispatch</strong> wurde soeben geändert.',
      'Wenn du diese Änderung vorgenommen hast, ist keine weitere Aktion erforderlich.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
    footerNote:
      'Diese E-Mail wurde automatisch gesendet, um dich über Änderungen an deinem Konto zu informieren.',
  },

  identityLinked: {
    id: 'identity-linked',
    name: 'Identity linked',
    description: 'Notify users when a new identity has been linked to their account',
    subject: 'Neue Anmeldemethode verknüpft – MyDispatch',
    previewText: 'Eine neue Anmeldemethode wurde mit deinem Konto verknüpft.',
    headline: 'Neue Anmeldemethode',
    bodyText: [
      'Hallo,',
      'eine neue Anmeldemethode wurde mit deinem <strong>MyDispatch</strong>-Konto verknüpft.',
      'Wenn du diese Verknüpfung vorgenommen hast, ist keine weitere Aktion erforderlich.',
      '<strong>Falls du diese Verknüpfung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
  },

  identityUnlinked: {
    id: 'identity-unlinked',
    name: 'Identity unlinked',
    description: 'Notify users when an identity has been unlinked from their account',
    subject: 'Anmeldemethode entfernt – MyDispatch',
    previewText: 'Eine Anmeldemethode wurde von deinem Konto entfernt.',
    headline: 'Anmeldemethode entfernt',
    bodyText: [
      'Hallo,',
      'eine Anmeldemethode wurde von deinem <strong>MyDispatch</strong>-Konto entfernt.',
      'Wenn du diese Änderung vorgenommen hast, ist keine weitere Aktion erforderlich.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
  },

  mfaAdded: {
    id: 'mfa-added',
    name: 'Multi-factor authentication method added',
    description:
      'Notify users when a new multi-factor authentication method has been added to their account',
    subject: 'Zwei-Faktor-Authentifizierung aktiviert – MyDispatch',
    previewText: 'Zwei-Faktor-Authentifizierung wurde für dein Konto aktiviert.',
    headline: '2FA aktiviert',
    bodyText: [
      'Hallo,',
      'die Zwei-Faktor-Authentifizierung wurde für dein <strong>MyDispatch</strong>-Konto aktiviert.',
      'Dein Konto ist jetzt noch sicherer geschützt.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
  },

  mfaRemoved: {
    id: 'mfa-removed',
    name: 'Multi-factor authentication method removed',
    description:
      'Notify users when a multi-factor authentication method has been removed from their account',
    subject: 'Zwei-Faktor-Authentifizierung deaktiviert – MyDispatch',
    previewText: 'Zwei-Faktor-Authentifizierung wurde für dein Konto deaktiviert.',
    headline: '2FA deaktiviert',
    bodyText: [
      'Hallo,',
      'die Zwei-Faktor-Authentifizierung wurde für dein <strong>MyDispatch</strong>-Konto deaktiviert.',
      '<strong>Falls du diese Änderung nicht vorgenommen hast, kontaktiere bitte umgehend unseren Support und ändere dein Passwort.</strong>',
    ],
    buttonText: 'Zum Dashboard',
    buttonVariable: 'https://www.my-dispatch.de/dashboard',
    footerNote:
      'Wir empfehlen, die Zwei-Faktor-Authentifizierung für maximale Sicherheit aktiviert zu lassen.',
  },
}

/**
 * Generiere HTML Template für Supabase
 */
export function generateSupabaseEmailTemplate(config: EmailTemplateConfig): string {
  const branding = MYDISPATCH_BRANDING

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.subject}</title>
  <style>
    /* Global Resets */
    body { margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #334155; }
    table { border-spacing: 0; border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    td { padding: 0; }
    img { border: 0; -ms-interpolation-mode: bicubic; display: block; }
    a { color: #2563eb; text-decoration: none; }

    /* Layout */
    .wrapper { width: 100%; table-layout: fixed; background-color: #f1f5f9; padding-bottom: 60px; }
    .main-content { background-color: #ffffff; margin: 0 auto; width: 100%; max-width: 580px; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0; }

    /* Header */
    .header-section { padding: 45px 0 20px 0; text-align: center; background-color: #ffffff; }
    .logo-img { width: 200px; height: auto; margin: 0 auto; }

    /* Content */
    .content-box { padding: 20px 40px 50px 40px; }
    .headline { color: #0f172a; font-size: 26px; font-weight: 800; margin: 0 0 20px 0; letter-spacing: -0.5px; text-align: center; line-height: 1.3; }
    .body-text { color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0; text-align: left; }

    /* Button */
    .btn-container { text-align: center; margin: 35px 0; }
    .btn-primary { background-color: #1e293b; color: #ffffff !important; padding: 16px 40px; border-radius: 8px; font-weight: 700; text-decoration: none; display: inline-block; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); transition: background-color 0.2s; }
    .btn-primary:hover { background-color: #0f172a; }

    /* Footer / Legal */
    .footer { background-color: #f8fafc; padding: 35px 40px; border-top: 1px solid #e2e8f0; text-align: left; }
    .footer-text { font-size: 12px; color: #94a3b8; line-height: 1.6; margin-bottom: 12px; }
    .footer-heading { font-size: 11px; color: #64748b; font-weight: 800; text-transform: uppercase; margin-bottom: 5px; letter-spacing: 0.5px; }
    .legal-divider { border-top: 1px solid #cbd5e1; margin: 20px 0; opacity: 0.5; }

    /* Responsive */
    @media screen and (max-width: 600px) {
      .wrapper { padding-top: 10px; }
      .main-content { width: 100% !important; border-radius: 0; box-shadow: none; border: none; }
      .content-box { padding: 30px 20px !important; }
      .footer { padding: 30px 20px !important; }
      .headline { font-size: 22px !important; }
      .logo-img { width: 160px !important; }
    }
  </style>
</head>
<body>

  <div style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${config.previewText}
  </div>

  <center class="wrapper">
    <table class="main-content" width="100%" role="presentation">

      <tr>
        <td class="header-section">
          <a href="${branding.websiteUrl}" target="_blank">
            <img src="${branding.logoUrl}"
                 alt="${branding.companyName} Logo"
                 class="logo-img"
                 width="200">
          </a>
        </td>
      </tr>

      <tr>
        <td class="content-box">

          <h1 class="headline">${config.headline}</h1>

          ${config.bodyText.map((text) => `<p class="body-text">${text}</p>`).join('\n          ')}

          <div class="btn-container">
            <a href="${config.buttonVariable}" class="btn-primary" target="_blank">${
    config.buttonText
  }</a>
          </div>

          <p class="body-text" style="font-size: 13px; margin-top: 30px; color: #64748b; text-align: center;">
            Funktioniert der Button nicht? Kopiere diesen Link:<br>
            <a href="${config.buttonVariable}" style="color: #3b82f6; word-break: break-all;">${
    config.buttonVariable
  }</a>
          </p>

        </td>
      </tr>

      <tr>
        <td class="footer">
          ${
            config.footerNote
              ? `<p class="footer-text" style="margin-bottom: 25px;">${config.footerNote}</p>`
              : ''
          }

          <table width="100%" role="presentation">
            <tr>
              <td valign="top" width="50%" style="padding-right: 15px;">
                <p class="footer-heading">Anbieter</p>
                <p class="footer-text">
                  ${branding.legalEntity}<br>
                  Inhaber: ${branding.owner}<br>
                  ${branding.address}
                </p>
              </td>
              <td valign="top" width="50%">
                <p class="footer-heading">Kontakt</p>
                <p class="footer-text">
                  Tel: ${branding.phone}<br>
                  <a href="mailto:${branding.email}" style="color:#64748b; text-decoration:none;">${
    branding.email
  }</a><br>
                  <a href="${
                    branding.websiteUrl
                  }" style="color:#64748b; text-decoration:none;">${branding.websiteUrl.replace(
    'https://',
    ''
  )}</a>
                </p>
              </td>
            </tr>
          </table>

          <div class="legal-divider"></div>

          <p class="footer-text" style="margin:0; font-size: 11px;">
            Verantwortlich i.S.d. § 55 Abs. 2 RStV: ${branding.owner}<br>
            ${branding.copyright}
          </p>
        </td>
      </tr>

    </table>
  </center>
</body>
</html>`
}

/**
 * Generiere alle Templates für Supabase Dashboard
 */
export function generateAllSupabaseTemplates(): Record<string, string> {
  const templates: Record<string, string> = {}

  for (const [key, config] of Object.entries(EMAIL_TEMPLATES)) {
    templates[key] = generateSupabaseEmailTemplate(config)
  }

  return templates
}

// Export für CLI Script
export default {
  branding: MYDISPATCH_BRANDING,
  templates: EMAIL_TEMPLATES,
  generateTemplate: generateSupabaseEmailTemplate,
  generateAll: generateAllSupabaseTemplates,
}
