import { NextRequest } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie"
import { backendUrl } from "@/lib/backend"
import { clearAuthCookie, jsonResponse } from "@/app/api/auth/_shared"

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
  if (!token) {
    const response = jsonResponse({ detail: "Logged out." }, 200)
    clearAuthCookie(response)
    return response
  }

  const backendResponse = await fetch(backendUrl("/auth/logout"), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })

  const text = await backendResponse.text()
  const payload = text ? JSON.parse(text) : null
  const response = jsonResponse(payload ?? { detail: "Logged out." }, backendResponse.ok ? 200 : backendResponse.status)
  clearAuthCookie(response)
  return response
}
