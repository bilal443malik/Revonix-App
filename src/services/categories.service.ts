import { parseJsonResponse } from "@/lib/http"

export type CategoryType = "income" | "expense"

export type Category = {
  id: string
  user_id: string
  name: string
  type: CategoryType
  icon: string | null
  color: string | null
  is_default: boolean
  created_at: string
}

export type CategoryInput = {
  name: string
  type: CategoryType
  icon?: string | null
  color?: string | null
}

class CategoriesService {
  async list(type?: CategoryType) {
    return parseJsonResponse<Category[]>(
      await fetch(`/api/categories${type ? `?type=${type}` : ""}`, {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async create(payload: CategoryInput) {
    return parseJsonResponse<Category>(
      await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async update(id: string, payload: Partial<Omit<CategoryInput, "type">>) {
    return parseJsonResponse<Category>(
      await fetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async delete(id: string) {
    const response = await fetch(`/api/categories/${id}`, { method: "DELETE" })
    if (!response.ok) {
      await parseJsonResponse(response)
    }
  }
}

export const categoriesService = new CategoriesService()
