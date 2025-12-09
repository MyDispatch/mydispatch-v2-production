/**
 * E-MAIL-SERVICE
 * ==============
 * Versendet E-Mails über Supabase Auth (Resend Provider)
 *
 * WICHTIG: Zwei Modi für E-Mails:
 * 1. MyDispatch-E-Mails (sendEmail) - für MyDispatch-eigene Kommunikation
 * 2. Company-E-Mails (sendCompanyEmail) - für Tenant-spezifische E-Mails
 */

import { Resend } from 'resend'
import { generateUnifiedEmailHTML, EmailContent } from './unified-template'
import {
  generateEmailHTML,
  CompanyEmailData,
  BOOKING_CONFIRMATION_TEMPLATE as _BOOKING_CONFIRMATION_TEMPLATE,
  EmailTemplate,
} from './templates'

// Resend client - nur initialisieren wenn API Key vorhanden
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

// Re-export für einfachen Import
export type { CompanyEmailData }

export interface SendEmailOptions {
  to: string
  subject: string
  content: EmailContent
  from?: string
}

export interface SendCompanyEmailOptions {
  to: string
  subject: string
  template: EmailTemplate
  data: Record<string, any>
  companyData: CompanyEmailData
  fromEmail?: string // Optional: Company-spezifische Absender-E-Mail
}

/**
 * Versende E-Mail über Supabase Auth Admin API (Resend Provider)
 *
 * Hinweis: Supabase Auth Admin API unterstützt nur Auth-bezogene E-Mails.
 * Für allgemeine E-Mails (Kontaktformular, etc.) verwenden wir eine Edge Function
 * oder direkt Resend API, falls verfügbar.
 */
export async function sendEmail(
  options: SendEmailOptions
): Promise<{ success: boolean; error?: string }> {
  try {
    const { to, subject, content, from = 'info@my-dispatch.de' } = options

    // Validiere E-Mail-Adresse
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(to)) {
      return { success: false, error: 'Ungültige E-Mail-Adresse' }
    }

    // Generiere HTML mit Template
    const html = generateUnifiedEmailHTML(content)

    // Development oder kein API Key: Logge E-Mail
    if (process.env.NODE_ENV === 'development' || !resend) {
      console.log('--- DEVELOPMENT EMAIL PREVIEW ---')
      console.log(`To: ${to}`)
      console.log(`Subject: ${subject}`)
      console.log('HTML Content (logged to console)')
      console.log('---------------------------------')
      return { success: true }
    }

    // Versende E-Mail über Resend
    const { error } = await resend!.emails.send({
      from: `MyDispatch <${from}>`,
      to: [to],
      subject: subject,
      html: html,
    })

    if (error) {
      console.error('[EmailService] Resend error:', error)
      return { success: false, error: error.message || 'Fehler beim Versenden der E-Mail' }
    }

    return { success: true }
  } catch (error: any) {
    console.error('[EmailService] Fehler beim Versenden der E-Mail:', error)
    return { success: false, error: error.message || 'Unbekannter Fehler' }
  }
}

/**
 * Versende Company-spezifische E-Mail mit Branding
 *
 * Diese Funktion verwendet das Company-Branding (Logo, Name, Farben)
 * für alle E-Mails die im Namen eines Unternehmens versendet werden.
 *
 * WICHTIG: Diese Funktion MUSS für alle Tenant-E-Mails verwendet werden:
 * - Buchungsbestätigungen
 * - Rechnungen
 * - Fahrer-Benachrichtigungen
 * - Kunden-Kommunikation
 */
export async function sendCompanyEmail(
  options: SendCompanyEmailOptions
): Promise<{ success: boolean; error?: string }> {
  try {
    const { to, subject, template, data, companyData, fromEmail } = options

    // Validiere E-Mail-Adresse
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(to)) {
      return { success: false, error: 'Ungültige E-Mail-Adresse' }
    }

    // Generiere HTML mit Company-Branding
    const html = generateEmailHTML(template, data, companyData, false)

    // Bestimme Absender: Company-E-Mail oder Fallback auf MyDispatch
    // HINWEIS: Resend erlaubt nur verifizierte Domains als Absender
    // Für Production müssen Company-Domains verifiziert werden
    const senderEmail = fromEmail || companyData.email || 'info@my-dispatch.de'
    const senderName = companyData.name || 'MyDispatch'

    // Development oder kein API Key: Logge E-Mail
    if (process.env.NODE_ENV === 'development' || !resend) {
      console.log('--- DEVELOPMENT COMPANY EMAIL PREVIEW ---')
      console.log(`From: ${senderName} <${senderEmail}>`)
      console.log(`To: ${to}`)
      console.log(`Subject: ${subject}`)
      console.log(`Company: ${companyData.name}`)
      console.log(`Logo: ${companyData.logo_url || 'none'}`)
      console.log('HTML Content (logged to console)')
      console.log('------------------------------------------')
      return { success: true }
    }

    // Versende E-Mail über Resend
    const { error } = await resend!.emails.send({
      from: `${senderName} <${senderEmail}>`,
      to: [to],
      subject: subject,
      html: html,
    })

    if (error) {
      console.error('[EmailService] Resend error for company email:', error)
      return { success: false, error: error.message || 'Fehler beim Versenden der E-Mail' }
    }

    return { success: true }
  } catch (error: any) {
    console.error('[EmailService] Fehler beim Versenden der Company-E-Mail:', error)
    return { success: false, error: error.message || 'Unbekannter Fehler' }
  }
}

/**
 * Versende Kontaktformular-E-Mail an MyDispatch
 */
export async function sendContactFormEmail(data: {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  company?: string
}): Promise<{ success: boolean; error?: string }> {
  const content: EmailContent = {
    headline: 'Neue Kontaktanfrage',
    greeting: 'Hallo,',
    body: `Sie haben eine neue Kontaktanfrage über das MyDispatch-Kontaktformular erhalten:

Name: ${data.name}
E-Mail: ${data.email}
Telefon: ${data.phone}
${data.company ? `Unternehmen: ${data.company}\n` : ''}
Betreff: ${data.subject}

Nachricht:
${data.message}`,
  }

  return sendEmail({
    to: 'info@my-dispatch.de',
    subject: `Kontaktanfrage: ${data.subject}`,
    content,
  })
}

/**
 * Versende Antwort-E-Mail an Kontaktanfrage
 */
export async function sendContactResponseEmail(data: {
  to: string
  subject: string
  message: string
  originalSubject?: string
}): Promise<{ success: boolean; error?: string }> {
  const content: EmailContent = {
    headline: 'Antwort auf Ihre Anfrage',
    greeting: 'Hallo,',
    body: `vielen Dank für Ihre Anfrage. Hier ist unsere Antwort:

${data.message}

Bei weiteren Fragen stehen wir Ihnen gerne zur Verfügung.`,
  }

  return sendEmail({
    to: data.to,
    subject: data.subject || `Re: ${data.originalSubject || 'Ihre Anfrage'}`,
    content,
  })
}

/**
 * Versende Partner-Weiterleitungs-E-Mail
 */
export async function sendPartnerForwardEmail(data: {
  to: string
  bookingId: string
  bookingDetails: string
}): Promise<{ success: boolean; error?: string }> {
  const content: EmailContent = {
    headline: 'Auftrag weitergeleitet',
    greeting: 'Sehr geehrte/r Partner,',
    body: `wir leiten Ihnen folgenden Auftrag zur Bearbeitung weiter:

${data.bookingDetails}

Bitte bearbeiten Sie diesen Auftrag entsprechend.`,
  }

  return sendEmail({
    to: data.to,
    subject: `Auftrag ${data.bookingId} - Weiterleitung`,
    content,
  })
}

/**
 * Versende Team-Einladungs-E-Mail
 */
export async function sendTeamInvitationEmail(data: {
  to: string
  companyName: string
  role: string
  inviteUrl: string
}): Promise<{ success: boolean; error?: string }> {
  const roleText =
    data.role === 'admin' ? 'Administrator' : data.role === 'dispatcher' ? 'Disponent' : 'Benutzer'

  const content: EmailContent = {
    headline: 'Team-Einladung',
    greeting: 'Hallo,',
    body: `Sie wurden eingeladen, dem Team von ${data.companyName} beizutreten.

Ihre Rolle: ${roleText}

Klicken Sie auf den folgenden Link, um die Einladung anzunehmen.`,
    buttonText: 'Einladung annehmen',
    buttonUrl: data.inviteUrl,
    footerNote: 'Funktioniert der Button nicht? Kopiere diesen Link:',
  }

  return sendEmail({
    to: data.to,
    subject: `Einladung zu ${data.companyName} - MyDispatch`,
    content,
  })
}

/**
 * Versende Kontaktformular-Bestätigung an Absender
 */
export async function sendContactFormConfirmation(data: {
  to: string
  name: string
  subject: string
}): Promise<{ success: boolean; error?: string }> {
  const content: EmailContent = {
    headline: 'Vielen Dank für Ihre Nachricht!',
    greeting: `Hallo ${data.name},`,
    body: `wir haben Ihre Anfrage zum Thema "${data.subject}" erhalten.

Unser Team wird sich schnellstmöglich bei Ihnen melden – in der Regel innerhalb von 24 Stunden an Werktagen.

Falls Sie dringende Fragen haben, erreichen Sie uns auch telefonisch unter +49 170 8004423.

Mit freundlichen Grüßen
Ihr MyDispatch-Team`,
  }

  return sendEmail({
    to: data.to,
    subject: `Ihre Anfrage bei MyDispatch: ${data.subject}`,
    content,
  })
}

/**
 * Versende Buchungsbestätigung an Kunden
 */
export async function sendBookingConfirmation(data: {
  to: string
  customerName: string
  bookingId: string
  pickupAddress: string
  dropoffAddress: string
  pickupTime: string
  price?: number
  driverName?: string
  companyName: string
}): Promise<{ success: boolean; error?: string }> {
  const priceText = data.price ? `\nPreis: ${data.price.toFixed(2)} €` : ''
  const driverText = data.driverName ? `\nIhr Fahrer: ${data.driverName}` : ''

  const content: EmailContent = {
    headline: 'Buchungsbestätigung',
    greeting: `Hallo ${data.customerName},`,
    body: `vielen Dank für Ihre Buchung bei ${data.companyName}!

Ihre Fahrt wurde erfolgreich gebucht:

Buchungsnummer: ${data.bookingId}
Abholadresse: ${data.pickupAddress}
Zieladresse: ${data.dropoffAddress}
Abholzeit: ${data.pickupTime}${priceText}${driverText}

Wir freuen uns auf Ihre Fahrt!

Mit freundlichen Grüßen
${data.companyName}`,
  }

  return sendEmail({
    to: data.to,
    subject: `Buchungsbestätigung #${data.bookingId} - ${data.companyName}`,
    content,
  })
}

/**
 * Versende Rechnungs-E-Mail mit PDF-Link
 */
export async function sendInvoiceEmail(data: {
  to: string
  customerName: string
  invoiceNumber: string
  totalAmount: number
  dueDate: string
  pdfUrl?: string
  companyName: string
}): Promise<{ success: boolean; error?: string }> {
  const content: EmailContent = {
    headline: 'Ihre Rechnung',
    greeting: `Guten Tag ${data.customerName},`,
    body: `anbei erhalten Sie Ihre Rechnung von ${data.companyName}.

Rechnungsnummer: ${data.invoiceNumber}
Gesamtbetrag: ${data.totalAmount.toFixed(2)} €
Fällig am: ${data.dueDate}

Bitte überweisen Sie den Betrag innerhalb der Zahlungsfrist auf das in der Rechnung angegebene Konto.

Bei Fragen zur Rechnung stehen wir Ihnen gerne zur Verfügung.

Mit freundlichen Grüßen
${data.companyName}`,
    buttonText: data.pdfUrl ? 'Rechnung herunterladen' : undefined,
    buttonUrl: data.pdfUrl,
    footerNote: data.pdfUrl ? 'Link zum PDF-Download:' : undefined,
  }

  return sendEmail({
    to: data.to,
    subject: `Rechnung ${data.invoiceNumber} - ${data.companyName}`,
    content,
  })
}

/**
 * Versende Angebots-E-Mail mit Accept/Reject Links
 */
export async function sendQuoteEmail(data: {
  to: string
  customerName: string
  quoteNumber: string
  totalAmount: number
  validUntil: string
  description?: string
  acceptUrl: string
  rejectUrl: string
  companyName: string
}): Promise<{ success: boolean; error?: string }> {
  const descriptionText = data.description ? `\n\nDetails:\n${data.description}` : ''

  const content: EmailContent = {
    headline: 'Ihr Angebot',
    greeting: `Guten Tag ${data.customerName},`,
    body: `wir freuen uns, Ihnen folgendes Angebot zu unterbreiten:

Angebotsnummer: ${data.quoteNumber}
Gesamtbetrag: ${data.totalAmount.toFixed(2)} €
Gültig bis: ${data.validUntil}${descriptionText}

Klicken Sie auf "Angebot annehmen", um das Angebot zu bestätigen, oder auf "Angebot ablehnen", wenn Sie nicht interessiert sind.

Bei Fragen stehen wir Ihnen gerne zur Verfügung.

Mit freundlichen Grüßen
${data.companyName}`,
    buttonText: 'Angebot annehmen',
    buttonUrl: data.acceptUrl,
    footerNote: `Nicht interessiert? Angebot ablehnen: ${data.rejectUrl}`,
  }

  return sendEmail({
    to: data.to,
    subject: `Angebot ${data.quoteNumber} - ${data.companyName}`,
    content,
  })
}

/**
 * Versende Schichtabrechnung an Fahrer
 */
export async function sendShiftSummaryEmail(data: {
  to: string
  driverName: string
  shiftDate: string
  shiftStart: string
  shiftEnd: string
  totalBookings: number
  totalRevenue: number
  totalDistance: number
  provision?: number
  companyName: string
}): Promise<{ success: boolean; error?: string }> {
  const provisionText = data.provision
    ? `\nProvision (${data.provision}%): ${((data.totalRevenue * data.provision) / 100).toFixed(
        2
      )} €`
    : ''

  const content: EmailContent = {
    headline: 'Schichtabrechnung',
    greeting: `Hallo ${data.driverName},`,
    body: `hier ist Ihre Schichtabrechnung für den ${data.shiftDate}:

Schichtzeit: ${data.shiftStart} - ${data.shiftEnd}

Zusammenfassung:
• Fahrten: ${data.totalBookings}
• Umsatz: ${data.totalRevenue.toFixed(2)} €
• Gefahrene Kilometer: ${data.totalDistance.toFixed(1)} km${provisionText}

Bei Fragen zu dieser Abrechnung wenden Sie sich bitte an Ihr Unternehmen.

Mit freundlichen Grüßen
${data.companyName}`,
  }

  return sendEmail({
    to: data.to,
    subject: `Schichtabrechnung ${data.shiftDate} - ${data.companyName}`,
    content,
  })
}
