import { parseJsonResponse } from "@/lib/http"

export type Goal = {
  id: string
  user_id: string
  title: string
  description: string | null
  goal_type: string
  target_amount: string | number
  current_amount: string | number
  target_date: string | null
  status: string
  progress_percentage: string | number
  remaining_amount: string | number
  monthly_required_savings: string | number
  expected_completion: string | null
  created_at: string
  updated_at: string
}

export type GoalInput = {
  title: string
  description?: string | null
  goal_type: string
  target_amount: string | number
  current_amount: string | number
  target_date?: string | null
  status?: string
}

class GoalsService {
  async list() {
    return parseJsonResponse<Goal[]>(
      await fetch("/api/goals", {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async create(payload: GoalInput) {
    return parseJsonResponse<Goal>(
      await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async update(id: string, payload: Partial<GoalInput>) {
    return parseJsonResponse<Goal>(
      await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async delete(id: string) {
    const response = await fetch(`/api/goals/${id}`, { method: "DELETE" })
    if (!response.ok) {
      await parseJsonResponse(response)
    }
  }
}

export const goalsService = new GoalsService()
