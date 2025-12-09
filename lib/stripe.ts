import 'server-only'

import Stripe from 'stripe'

// Lazy-initialized Stripe client für Build-Kompatibilität
let stripeInstance: Stripe | null = null

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured')
    }
    stripeInstance = new Stripe(secretKey)
  }
  return stripeInstance
}

// Legacy export für Abwärtskompatibilität (DEPRECATED)
// Verwende stattdessen getStripe()
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : (null as unknown as Stripe)
