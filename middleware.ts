import { NextRequest, NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants"
import { backendUrl } from "@/lib/backend"

const PUBLIC_PATHS = ["/login", "/register"]
const PROTECTED_PREFIXES = ["/app"]

async function verifySession(token: string) {
  const response = await fetch(backendUrl("/auth/me"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  return response.ok
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
  const isPublicAuthRoute = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  const isProtectedRoute = PROTECTED_PREFIXES.some((path) => pathname === path || pathname.startsWith(`${path}/`))

  if (!token) {
    if (isProtectedRoute) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
    return NextResponse.next()
  }

  const sessionIsValid = await verifySession(token)
  if (!sessionIsValid) {
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete(AUTH_COOKIE_NAME)
    return response
  }

  if (isPublicAuthRoute) {
    return NextResponse.redirect(new URL("/app", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
