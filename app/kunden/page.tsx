import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MainLayout } from '@/components/layout/MainLayout'
import { CustomersPageClient } from '@/components/customers/CustomersPageClient'

export const dynamic = 'force-dynamic'

export default async function CustomersPage() {
  const supabase = await createClient()

  if (!supabase) {
    redirect('/auth/login')
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single()

  let customers: any[] = []
  let bookings: any[] = []
  let invoices: any[] = []

  if (profile?.company_id) {
    const [customersResult, bookingsResult, invoicesResult] = await Promise.all([
      supabase
        .from('customers')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('id, customer_id, status, price, created_at')
        .eq('company_id', profile.company_id),
      supabase
        .from('invoices')
        .select('id, customer_id, status, total_amount')
        .eq('company_id', profile.company_id),
    ])

    customers = customersResult.data || []
    bookings = bookingsResult.data || []
    invoices = invoicesResult.data || []
  }

  return (
    <MainLayout>
      <CustomersPageClient
        initialCustomers={customers}
        bookings={bookings}
        invoices={invoices}
        companyId={profile?.company_id || null}
      />
    </MainLayout>
  )
}
