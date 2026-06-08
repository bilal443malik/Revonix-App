import { parseJsonResponse } from "@/lib/http"

export type Budget = {
  id: string
  user_id: string
  category: string
  monthly_limit: string | number
  warning_threshold_percentage: string | number
  created_at: string
  updated_at: string
}

export type BudgetInput = {
  category: string
  monthly_limit: string | number
  warning_threshold_percentage: string | number
}

export type BudgetSummaryItem = {
  category: string
  limit: string | number
  spent: string | number
  remaining: string | number
  usage_percentage: string | number
  status: "healthy" | "warning" | "exceeded"
}

class BudgetsService {
  async list() {
    return parseJsonResponse<Budget[]>(
      await fetch("/api/budgets", {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async summary() {
    return parseJsonResponse<BudgetSummaryItem[]>(
      await fetch("/api/budgets/summary", {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async create(payload: BudgetInput) {
    return parseJsonResponse<Budget>(
      await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async update(id: string, payload: Partial<BudgetInput>) {
    return parseJsonResponse<Budget>(
      await fetch(`/api/budgets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async delete(id: string) {
    const response = await fetch(`/api/budgets/${id}`, { method: "DELETE" })
    if (!response.ok) {
      await parseJsonResponse(response)
    }
  }
}

export const budgetsService = new BudgetsService()
