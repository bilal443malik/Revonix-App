import { parseJsonResponse } from "@/lib/http"

export type TransactionType = "expense" | "income" | "transfer"

export type Transaction = {
  id: string
  user_id: string
  account_id: string
  category_id: string | null
  transaction_date: string
  merchant: string
  description: string | null
  amount: string | number
  type: TransactionType
  category: string | null
  currency: string
  account_name: string | null
  source: string
  external_id: string | null
  import_batch_id: string | null
  duplicate_fingerprint: string
  raw_payload: Record<string, unknown> | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type TransactionListResponse = {
  items: Transaction[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export type TransactionListParams = {
  page?: number
  page_size?: number
  search?: string
  category?: string
  type?: TransactionType | "all"
  sort_by?: "transaction_date" | "merchant" | "amount" | "category" | "created_at"
  sort_dir?: "asc" | "desc"
}

export type TransactionImportResponse = {
  imported_count: number
  skipped_count: number
  duplicate_count: number
  errors: Array<{
    row_number: number
    message: string
    raw_row: Record<string, string | null> | null
  }>
}

export type TransactionCreateInput = {
  account_id: string
  category_id?: string | null
  transaction_date: string
  merchant: string
  description?: string | null
  amount: string | number
  type: TransactionType
  category?: string | null
  currency?: string
  account_name?: string | null
  notes?: string | null
}

class TransactionsService {
  async create(payload: TransactionCreateInput) {
    return parseJsonResponse<Transaction>(
      await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async list(params: TransactionListParams = {}) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value && value !== "all") {
        searchParams.set(key, String(value))
      }
    })
    const query = searchParams.toString()
    return parseJsonResponse<TransactionListResponse>(
      await fetch(`/api/transactions${query ? `?${query}` : ""}`, {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async importCsv(file: File) {
    const formData = new FormData()
    formData.set("file", file)
    return parseJsonResponse<TransactionImportResponse>(
      await fetch("/api/transactions/import", {
        method: "POST",
        body: formData,
      })
    )
  }

  async delete(id: string) {
    const response = await fetch(`/api/transactions/${id}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      await parseJsonResponse(response)
    }
  }
}

export const transactionsService = new TransactionsService()
