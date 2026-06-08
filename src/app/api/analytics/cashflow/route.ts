import { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET(request: NextRequest) {
  return proxyBackendRequest(`/analytics/cashflow${request.nextUrl.search}`)
}
