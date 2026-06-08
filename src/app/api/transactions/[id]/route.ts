import { NextRequest } from "next/server"

import { proxyTransactionsRequest } from "@/app/api/transactions/_shared"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  return proxyTransactionsRequest(`/transactions/${id}`)
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const body = await request.text()
  return proxyTransactionsRequest(`/transactions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body,
  })
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  return proxyTransactionsRequest(`/transactions/${id}`, {
    method: "DELETE",
  })
}
