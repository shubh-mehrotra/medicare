import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public routes — no auth needed
  const isPublicShop = pathname.startsWith('/shop') &&
    !pathname.includes('/admin') &&
    !pathname.includes('/pos') &&
    !pathname.includes('/sales') &&
    !pathname.includes('/reports')

  if (isPublicShop || pathname === '/' || pathname.startsWith('/login')) {
    return NextResponse.next()
  }

  const isProtected = pathname.startsWith('/admin') || pathname.startsWith('/shop')
  if (!isProtected) return NextResponse.next()

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Fetch role from users table
  const { data: appUser } = await supabase
    .from('users')
    .select('role, pharmacy_id')
    .eq('id', user.id)
    .single()

  // No role assigned yet — allow through (handle in page)
  if (!appUser) return response

  const { role, pharmacy_id } = appUser

  // Platform admin trying to access pharmacy routes — allow
  if (role === 'platform_admin') return response

  // Non-admin trying to access /admin — redirect to their pharmacy
  if (pathname.startsWith('/admin')) {
    if (!pharmacy_id) return NextResponse.redirect(new URL('/login', request.url))
    const { data: pharmacy } = await supabase
      .from('pharmacies')
      .select('slug')
      .eq('id', pharmacy_id)
      .single()
    if (pharmacy) return NextResponse.redirect(new URL(`/shop/${pharmacy.slug}/admin`, request.url))
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Staff roles — restrict to their pharmacy only
  if (pharmacy_id && pathname.startsWith('/shop')) {
    const { data: pharmacy } = await supabase
      .from('pharmacies')
      .select('slug')
      .eq('id', pharmacy_id)
      .single()

    if (pharmacy && !pathname.startsWith(`/shop/${pharmacy.slug}`)) {
      return NextResponse.redirect(new URL(`/shop/${pharmacy.slug}/admin`, request.url))
    }

    // Staff can only access POS
    if (role === 'staff' && pharmacy && !pathname.includes('/pos')) {
      return NextResponse.redirect(new URL(`/shop/${pharmacy.slug}/pos`, request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/shop/:path*', '/login'],
}
