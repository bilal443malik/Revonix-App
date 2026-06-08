import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants"
import { backendUrl } from "@/lib/backend"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value

  if (!token) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 })
  }

  const response = await fetch(backendUrl("/dashboard/summary"), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  return NextResponse.json(payload, { status: response.status })
}
