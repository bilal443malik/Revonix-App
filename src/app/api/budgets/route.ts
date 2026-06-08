import { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET() {
  return proxyBackendRequest("/budgets")
}

export async function POST(request: NextRequest) {
  return proxyBackendRequest("/budgets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
}
