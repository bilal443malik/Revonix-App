import { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET(request: NextRequest) {
  return proxyBackendRequest(`/categories${request.nextUrl.search}`)
}

export async function POST(request: NextRequest) {
  return proxyBackendRequest("/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
}
