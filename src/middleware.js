import { NextResponse } from 'next/server'

export async function middleware(request) {
  const { pathname } = request.nextUrl

  // Only apply middleware to /admin routes
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next()
  }

  // Allow /admin/login without authentication
  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  // For other /admin routes, the client-side layout will handle auth checks
  // This is a simple pass-through; real auth happens in the layout
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
