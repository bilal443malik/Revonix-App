import { NextRequest } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie"
import { backendUrl } from "@/lib/backend"
import { clearAuthCookie, jsonResponse } from "@/app/api/auth/_shared"

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
  if (!token) {
    return jsonResponse({ detail: "Not authenticated." }, 401)
  }

  const backendResponse = await fetch(backendUrl("/auth/me"), {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })

  const text = await backendResponse.text()
  const payload = text ? JSON.parse(text) : null

  if (!backendResponse.ok) {
    const response = jsonResponse(payload ?? { detail: "Not authenticated." }, backendResponse.status)
    if (backendResponse.status === 401) {
      clearAuthCookie(response)
    }
    return response
  }

  return jsonResponse(payload, 200)
}
