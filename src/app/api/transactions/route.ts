import { NextRequest } from "next/server"

import { proxyTransactionsRequest } from "@/app/api/transactions/_shared"

export async function GET(request: NextRequest) {
  const query = request.nextUrl.search
  return proxyTransactionsRequest(`/transactions${query}`)
}

export async function POST(request: NextRequest) {
  return proxyTransactionsRequest("/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  })
}
