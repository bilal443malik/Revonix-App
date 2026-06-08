import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET() {
  return proxyBackendRequest("/analytics/category-breakdown")
}
