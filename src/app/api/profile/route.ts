import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function GET() {
  return proxyBackendRequest("/profile", {
    method: "GET",
  })
}

export async function PATCH(request: Request) {
  const payload = await request.text()
  return proxyBackendRequest("/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: payload,
  })
}
