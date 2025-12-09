import type React from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { checkSubscriptionAccess } from '@/lib/subscription-server'

export const dynamic = 'force-dynamic'

// Kunden-Account Email - sollte ins Kunden-Portal
const CUSTOMER_ACCOUNT_EMAIL = 'courbois83@gmail.com'
// Master-Account Email - hat vollen Zugang
const MASTER_ACCOUNT_EMAIL = 'nexify.login@gmail.com'

function isCustomerAccount(email: string | undefined | null): boolean {
  if (!email) return false
  return email.toLowerCase().trim() === CUSTOMER_ACCOUNT_EMAIL
}

function isMasterAccount(email: string | undefined | null): boolean {
  if (!email) return false
  return email.toLowerCase().trim() === MASTER_ACCOUNT_EMAIL.toLowerCase()
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      redirect('/auth/login')
    }

    // MASTER ACCOUNT: Direkter Zugang ohne weitere Prüfungen
    if (isMasterAccount(user.email)) {
      console.log('[Dashboard] Master-Account erkannt - voller Zugang gewährt')
      return <>{children}</>
    }

    // Spezielle Routing-Logik für Kunden-Account
    if (isCustomerAccount(user.email)) {
      // Prüfe ob Kunde in customers Tabelle existiert
      const { data: customer } = await supabase
        .from('customers')
        .select('id, company_id, company:companies(company_slug)')
        .eq('user_id', user.id)
        .single()

      if (customer) {
        const companySlug = (customer.company as any)?.company_slug
        if (companySlug) {
          redirect(`/c/${companySlug}/kunde/portal`)
        }
        redirect('/kunden-portal')
      }
      // Fallback: Weiterleitung ins Kunden-Portal
      redirect('/kunden-portal')
    }

    const subscriptionAccess = await checkSubscriptionAccess()

    if (!subscriptionAccess.hasAccess) {
      redirect('/subscription-required')
    }

    return <>{children}</>
  } catch (error) {
    console.error('[v0] Dashboard layout error:', error)
    redirect('/auth/login')
  }
}
