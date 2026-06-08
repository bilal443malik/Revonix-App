import { parseJsonResponse } from "@/lib/http"

export type DashboardTransactionPreview = {
  id: string
  merchant: string
  category: string | null
  amount: string | number
  transaction_date: string
}

export type SpendingCompositionItem = {
  category: string
  amount: string | number
  percentage: number
}

export type DashboardSummary = {
  total_spending: string | number
  transactions_count: number
  categories_count: number
  monthly_spending: string | number
  recent_transactions: DashboardTransactionPreview[]
  spending_composition: SpendingCompositionItem[]
}

class DashboardService {
  async getSummary() {
    return parseJsonResponse<DashboardSummary>(
      await fetch("/api/dashboard/summary", {
        method: "GET",
        cache: "no-store",
      })
    )
  }
}

export const dashboardService = new DashboardService()
