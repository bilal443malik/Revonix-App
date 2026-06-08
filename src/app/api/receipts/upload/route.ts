import { proxyBackendRequest } from "@/app/api/_shared/backend-proxy"

export async function POST(request: Request) {
  const formData = await request.formData()
  return proxyBackendRequest("/receipts/upload", {
    method: "POST",
    body: formData,
  })
}
