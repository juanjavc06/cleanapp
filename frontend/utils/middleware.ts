import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const COOKIE_NAME = 'lc_project'
const PROJECT_QP = 'project'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

export function middleware(req: NextRequest) {
  const { nextUrl } = req
  const qp = nextUrl.searchParams.get(PROJECT_QP)
  const existing = req.cookies.get(COOKIE_NAME)?.value

  // Early return when nothing to do
  if (!qp || qp === existing) {
    return NextResponse.next()
  }

  const res = NextResponse.next()
  res.cookies.set(COOKIE_NAME, qp, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
  })
  return res
}

export const config = {
  // Run on all routes except Next internals and static assets
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
