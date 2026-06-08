import { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  return proxyBackendRequest(`/accounts/${id}`)
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  return proxyBackendRequest(`/accounts/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  return proxyBackendRequest(`/accounts/${id}`, { method: "DELETE" })
}
