/**
 * STRIPE CLIENT LIBRARY
 * =====================
 * Zentrale Stripe-Integration für MyDispatch
 */

import Stripe from 'stripe'

// Lazy-initialized Stripe Client für Build-Kompatibilität
let stripeInstance: Stripe | null = null

export function getStripeClient(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured')
    }
    stripeInstance = new Stripe(secretKey, {
      apiVersion: '2025-11-17.clover',
      typescript: true,
    })
  }
  return stripeInstance
}

// Legacy export für Abwärtskompatibilität
// DEPRECATED: Verwende stattdessen getStripeClient()
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-11-17.clover',
      typescript: true,
    })
  : (null as unknown as Stripe)

// Tarif-Konfiguration mit Stripe Price IDs
export const STRIPE_PRICES = {
  starter: {
    monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || 'price_starter_monthly',
    yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || 'price_starter_yearly',
    amount: { monthly: 3900, yearly: 37440 },
  },
  business: {
    monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || 'price_business_monthly',
    yearly: process.env.STRIPE_PRICE_BUSINESS_YEARLY || 'price_business_yearly',
    amount: { monthly: 9900, yearly: 95040 },
  },
  enterprise: {
    monthly: null,
    yearly: null,
    amount: { monthly: null, yearly: null },
  },
} as const

export type SubscriptionTier = keyof typeof STRIPE_PRICES
export type BillingPeriod = 'monthly' | 'yearly'

/**
 * Erstellt eine Checkout-Session für ein Abo
 */
export async function createCheckoutSession(options: {
  companyId: string
  tier: SubscriptionTier
  period: BillingPeriod
  successUrl: string
  cancelUrl: string
  customerEmail?: string
}) {
  const priceId = STRIPE_PRICES[options.tier][options.period]

  if (!priceId) {
    throw new Error(`Kein Preis für ${options.tier} ${options.period} konfiguriert`)
  }

  return stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card', 'sepa_debit'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: options.successUrl,
    cancel_url: options.cancelUrl,
    customer_email: options.customerEmail,
    metadata: {
      company_id: options.companyId,
      tier: options.tier,
      period: options.period,
    },
    subscription_data: {
      metadata: {
        company_id: options.companyId,
        tier: options.tier,
      },
    },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
    tax_id_collection: { enabled: true },
  })
}

/**
 * Erstellt ein Kundenportal-Session
 */
export async function createPortalSession(customerId: string, returnUrl: string) {
  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
}

/**
 * Holt Subscription-Details
 */
export async function getSubscription(subscriptionId: string) {
  return stripe.subscriptions.retrieve(subscriptionId)
}

/**
 * Kündigt ein Abo zum Periodenende
 */
export async function cancelSubscription(subscriptionId: string) {
  return stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })
}
