import { NextRequest } from "next/server"

import { proxyTransactionsRequest } from "@/app/api/transactions/_shared"

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  return proxyTransactionsRequest("/transactions/import", {
    method: "POST",
    body: formData,
  })
}
