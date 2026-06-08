import { NextRequest } from "next/server"

import { jsonResponse, proxyAuthRequest, setAuthCookie } from "@/app/api/auth/_shared"

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { response, payload } = await proxyAuthRequest("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    return jsonResponse(payload ?? { detail: "Unable to create account." }, response.status)
  }

  const nextResponse = jsonResponse(payload, response.status)
  setAuthCookie(nextResponse, payload.access_token)
  return nextResponse
}
