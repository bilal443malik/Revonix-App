import { NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants"
import { backendUrl } from "@/lib/backend"
import { getSessionCookieOptions } from "@/lib/auth-cookie"

export async function proxyAuthRequest(path: string, init: RequestInit) {
  const response = await fetch(backendUrl(path), {
    ...init,
    cache: "no-store",
  })

  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  return { response, payload }
}

export function jsonResponse(payload: unknown, status = 200) {
  return NextResponse.json(payload, { status })
}

export function setAuthCookie(response: NextResponse, token: string) {
  response.cookies.set(AUTH_COOKIE_NAME, token, getSessionCookieOptions(token))
}

export function clearAuthCookie(response: NextResponse) {
  response.cookies.delete(AUTH_COOKIE_NAME)
}
