/**
 * STRIPE BILLING WEBHOOK
 * ======================
 * Endpoint: /api/billing/webhook
 *
 * Verarbeitet alle Stripe-Events für Subscriptions
 * LIVE-MODUS - Keine Sandbox!
 */

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Stripe Client wird nur initialisiert wenn API Key vorhanden ist
// Für Build-Zeit ohne Secrets wird ein Fallback verwendet
const stripeSecretKey = process.env.STRIPE_SECRET_KEY

// Lazy initialization - verhindert Build-Fehler ohne Secrets
function getStripeClient(): Stripe {
  if (!stripeSecretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  return new Stripe(stripeSecretKey, {
    apiVersion: '2024-11-20' as any,
  })
}

export async function POST(request: NextRequest) {
  // Stripe Client lazy initialisieren - wirft Fehler wenn Secret fehlt
  let stripe: Stripe
  try {
    stripe = getStripeClient()
  } catch (err: any) {
    console.error('[Stripe Webhook] Stripe nicht konfiguriert:', err.message)
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  }

  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    console.error('[Stripe Webhook] Keine Signatur vorhanden')
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    console.error('[Stripe Webhook] Signatur-Fehler:', err.message)
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  console.log(`[Stripe Webhook] Event: ${event.type}`)

  const supabase = await createClient()

  try {
    switch (event.type) {
      // Checkout abgeschlossen
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session

        if (session.mode === 'subscription' && session.subscription) {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string)

          const companyId = session.metadata?.company_id
          if (!companyId) {
            console.error('[Stripe Webhook] Keine company_id in Metadata')
            break
          }

          // Update Company
          const { error } = await supabase
            .from('companies')
            .update({
              stripe_customer_id: session.customer as string,
              stripe_subscription_id: subscription.id,
              subscription_status: 'active',
              subscription_tier: determineTierFromPrice(subscription),
              subscription_period_end: subscription.items?.data?.[0]?.current_period_end
                ? new Date(subscription.items.data[0].current_period_end * 1000).toISOString()
                : null,
            })
            .eq('id', companyId)

          if (error) {
            console.error('[Stripe Webhook] Update error:', error)
          } else {
            console.log(`[Stripe Webhook] Company ${companyId} aktiviert`)
          }
        }
        break
      }

      // Subscription aktualisiert
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription

        const { error } = await supabase
          .from('companies')
          .update({
            subscription_status: subscription.status,
            subscription_tier: determineTierFromPrice(subscription),
            subscription_period_end: subscription.items?.data?.[0]?.current_period_end
              ? new Date(subscription.items.data[0].current_period_end * 1000).toISOString()
              : null,
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) {
          console.error('[Stripe Webhook] Subscription update error:', error)
        }
        break
      }

      // Subscription gelöscht/gekündigt
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        await supabase
          .from('companies')
          .update({
            subscription_status: 'canceled',
            subscription_tier: 'free',
          })
          .eq('stripe_subscription_id', subscription.id)

        console.log(`[Stripe Webhook] Subscription ${subscription.id} gekündigt`)
        break
      }

      // Zahlung erfolgreich
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        console.log(`[Stripe Webhook] Zahlung erfolgreich: ${invoice.id}`)
        break
      }

      // Zahlung fehlgeschlagen
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        console.error(`[Stripe Webhook] Zahlung fehlgeschlagen: ${invoice.id}`)

        // TODO: Email an Kunden senden
        // await sendPaymentFailedEmail(invoice.customer_email)
        break
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('[Stripe Webhook] Verarbeitungsfehler:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

/**
 * Bestimmt den Tarif basierend auf der Price ID
 */
function determineTierFromPrice(subscription: Stripe.Subscription): string {
  const priceId = subscription.items.data[0]?.price?.id
  const amount = subscription.items.data[0]?.price?.unit_amount

  // Fallback auf Preis-basierte Erkennung
  if (amount) {
    if (amount <= 4000) return 'starter' // ~39€
    if (amount <= 10000) return 'business' // ~99€
    return 'enterprise'
  }

  // Fallback auf Price ID Pattern
  if (priceId?.includes('starter')) return 'starter'
  if (priceId?.includes('business')) return 'business'
  if (priceId?.includes('enterprise')) return 'enterprise'

  return 'starter'
}

// Verhindere andere HTTP-Methoden
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}
