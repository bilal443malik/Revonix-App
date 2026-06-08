import { parseJsonResponse } from "@/lib/http"

export type ReceiptUploadResponse = {
  id: string
  status: string
  created_at: string
  file_upload: {
    id: string
    original_filename: string
    content_type: string | null
    size_bytes: number | null
    secure_url: string | null
    resource_type: string | null
    format: string | null
    bytes: number | null
    width: number | null
    height: number | null
    purpose: string
    status: string
    created_at: string
  }
}

class ReceiptsService {
  async upload(file: File) {
    const formData = new FormData()
    formData.append("file", file)
    return parseJsonResponse<ReceiptUploadResponse>(
      await fetch("/api/receipts/upload", {
        method: "POST",
        body: formData,
      })
    )
  }
}

export const receiptsService = new ReceiptsService()
