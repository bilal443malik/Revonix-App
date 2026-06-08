import { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET() {
  return proxyBackendRequest("/goals")
}

export async function POST(request: NextRequest) {
  return proxyBackendRequest("/goals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
}
