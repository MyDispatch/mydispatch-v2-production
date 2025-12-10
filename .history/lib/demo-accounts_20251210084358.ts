/**
 * Demo-Accounts Konfiguration für MyDispatch
 * Diese Accounts dienen zur Präsentation des Systems
 * 
 * HINWEIS: Passwörter sind Environment Variables!
 * Siehe: .env.local oder Deployment-Secrets
 */

export const DEMO_ACCOUNTS = {
  starter: {
    email: "demo.starter@my-dispatch.de",
    password: process.env.DEMO_STARTER_PASSWORD || "DEMO_PASSWORD_REQUIRED",
    tier: "starter",
    name: "Demo Starter",
    companyName: "Demo Starter GmbH",
    description: "Starter-Tarif Demo mit max. 3 Fahrern und 3 Fahrzeugen",
  },
  business: {
    email: "demo.business@my-dispatch.de",
    password: process.env.DEMO_BUSINESS_PASSWORD || "DEMO_PASSWORD_REQUIRED",
    tier: "business",
    name: "Demo Business",
    companyName: "Demo Business GmbH",
    description: "Business-Tarif Demo mit unbegrenzten Fahrern und Fahrzeugen",
  },
} as const

/**
 * Prüft ob eine E-Mail ein Demo-Account ist
 */
export function isDemoAccount(email: string): boolean {
  return email === DEMO_ACCOUNTS.starter.email || email === DEMO_ACCOUNTS.business.email
}

/**
 * Holt die Demo-Account-Details basierend auf E-Mail
 */
export function getDemoAccountDetails(email: string) {
  if (email === DEMO_ACCOUNTS.starter.email) {
    return DEMO_ACCOUNTS.starter
  }
  if (email === DEMO_ACCOUNTS.business.email) {
    return DEMO_ACCOUNTS.business
  }
  return null
}
