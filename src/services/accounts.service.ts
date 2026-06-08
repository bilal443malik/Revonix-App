import { parseJsonResponse } from "@/lib/http"

export type AccountType =
  | "checking"
  | "savings"
  | "cash"
  | "credit_card"
  | "business"
  | "investment"
  | "loan"
  | "emi"
  | "debt"

export type Account = {
  id: string
  user_id: string
  name: string
  account_type: AccountType
  institution_name: string | null
  current_balance: string | number
  currency: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type AccountInput = {
  name: string
  account_type: AccountType
  institution_name?: string | null
  current_balance: string | number
  currency?: string
  is_active?: boolean
}

class AccountsService {
  async list(includeInactive = false) {
    return parseJsonResponse<Account[]>(
      await fetch(`/api/accounts${includeInactive ? "?include_inactive=true" : ""}`, {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async create(payload: AccountInput) {
    return parseJsonResponse<Account>(
      await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async update(id: string, payload: Partial<AccountInput>) {
    return parseJsonResponse<Account>(
      await fetch(`/api/accounts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async delete(id: string) {
    const response = await fetch(`/api/accounts/${id}`, { method: "DELETE" })
    if (!response.ok) {
      await parseJsonResponse(response)
    }
  }
}

export const accountsService = new AccountsService()
