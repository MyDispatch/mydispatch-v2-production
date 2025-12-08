import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

// Master-Account hat immer vollen Zugriff
const MASTER_ACCOUNT_EMAIL = 'nexify.login@gmail.com'

// Protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/fahrer-portal',
  '/kunden-portal',
  '/admin',
  '/partner',
  '/einstellungen',
  '/auftraege',
  '/fahrer',
  '/kunden',
  '/fleet',
  '/finanzen',
  '/rechnungen',
  '/statistiken',
]

// Routes that require active subscription (not just authentication)
const subscriptionRequiredRoutes = [
  '/dashboard',
  '/auftraege',
  '/fahrer',
  '/kunden',
  '/fleet',
  '/finanzen',
  '/rechnungen',
  '/statistiken',
  '/einstellungen',
]

// Public routes (no auth required) - für zukünftige Erweiterung
// const _publicRoutes = [
//   '/',
//   '/auth/login',
//   '/auth/sign-up',
//   '/auth/forgot-password',
//   '/auth/reset-password',
//   '/auth/verify',
//   '/preise',
//   '/fragen',
//   '/kontakt',
//   '/impressum',
//   '/datenschutz',
//   '/agb',
//   '/nutzungsbedingungen',
//   '/ki-vorschriften',
//   '/pricing',
//   '/faq',
//   '/contact',
//   '/terms',
//   '/subscription-required',
// ]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/icons') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Create Supabase client
  let supabaseResponse = NextResponse.next({
    request: { headers: request.headers },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: object }>) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options as any)
          })
        },
      },
    }
  )

  // Get user session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Check route types
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))
  const isSubscriptionRoute = subscriptionRequiredRoutes.some((route) => pathname.startsWith(route))
  // const _isTenantRoute = pathname.startsWith('/c/') // Für zukünftige Tenant-Logik

  // Redirect to login if accessing protected route without user
  if (isProtectedRoute && !user) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Check subscription status for subscription-required routes
  if (isSubscriptionRoute && user) {
    // Master account bypasses all checks
    if (user.email?.toLowerCase() !== MASTER_ACCOUNT_EMAIL.toLowerCase()) {
      // Get company subscription status
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single()

      if (profile?.company_id) {
        const { data: company } = await supabase
          .from('companies')
          .select('subscription_status, subscription_plan')
          .eq('id', profile.company_id)
          .single()

        // Check if subscription is active
        const activeStatuses = ['active', 'trial']
        if (!company || !activeStatuses.includes(company.subscription_status || '')) {
          return NextResponse.redirect(new URL('/subscription-required', request.url))
        }
      } else {
        // No company assigned - redirect to subscription page
        return NextResponse.redirect(new URL('/subscription-required', request.url))
      }
    }
  }

  // Redirect to dashboard if accessing login page with active session
  if ((pathname === '/auth/login' || pathname === '/login') && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Add security headers
  supabaseResponse.headers.set('X-Content-Type-Options', 'nosniff')
  supabaseResponse.headers.set('X-Frame-Options', 'SAMEORIGIN')
  supabaseResponse.headers.set('X-XSS-Protection', '1; mode=block')
  supabaseResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot)$).*)',
  ],
}
