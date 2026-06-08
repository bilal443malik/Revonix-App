import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants"
import { backendUrl } from "@/lib/backend"

export async function getSessionToken() {
  const cookieStore = await cookies()
  return cookieStore.get(AUTH_COOKIE_NAME)?.value
}

export async function proxyBackendRequest(path: string, init: RequestInit = {}) {
  const token = await getSessionToken()
  if (!token) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 })
  }

  const response = await fetch(backendUrl(path), {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  if (response.status === 204) {
    return new NextResponse(null, { status: 204 })
  }

  return NextResponse.json(payload, { status: response.status })
}
