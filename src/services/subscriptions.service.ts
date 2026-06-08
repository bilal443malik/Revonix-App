import { parseJsonResponse } from "@/lib/http"

export type Subscription = {
  id: string
  user_id: string
  merchant_name: string
  avg_amount: string | number
  frequency: string
  status: string
  last_detected_at: string
  created_at: string
  updated_at: string
}

class SubscriptionsService {
  async list() {
    return parseJsonResponse<Subscription[]>(
      await fetch("/api/subscriptions", {
        method: "GET",
        cache: "no-store",
      })
    )
  }
}

export const subscriptionsService = new SubscriptionsService()
