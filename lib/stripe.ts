import "server-only"

import Stripe from "stripe"

// Lazy initialization to avoid build-time errors
let stripeInstance: Stripe | null = null

function getStripeClient(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY environment variable is not set")
    }
    stripeInstance = new Stripe(secretKey)
  }
  return stripeInstance
}

export const stripe = {
  get checkout() { return getStripeClient().checkout },
  get subscriptions() { return getStripeClient().subscriptions },
  get customers() { return getStripeClient().customers },
  get billingPortal() { return getStripeClient().billingPortal },
  get webhooks() { return getStripeClient().webhooks },
  get products() { return getStripeClient().products },
  get prices() { return getStripeClient().prices },
  get invoices() { return getStripeClient().invoices },
  get paymentIntents() { return getStripeClient().paymentIntents },
} as unknown as Stripe
