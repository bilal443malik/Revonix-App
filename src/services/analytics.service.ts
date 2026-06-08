import { parseJsonResponse } from "@/lib/http"

export type SpendingOverview = {
  total_spend: string | number
  avg_transaction: string | number
  monthly_spend: string | number
  category_count: number
  total_income: string | number
  total_expenses: string | number
  net_income: string | number
  savings_rate: string | number
  active_goals: number
  active_subscriptions: number
  current_net_worth: string | number
  monthly_cash_flow: string | number
}

export type CategoryBreakdownItem = {
  category: string
  total: string | number
  percentage: string | number
}

export type MonthlyTrendItem = {
  month: string
  total_spend: string | number
}

export type CashFlowTrendItem = {
  month: string
  income: string | number
  expenses: string | number
  net_cash_flow: string | number
}

export type TopMerchantItem = {
  merchant: string
  total_spend: string | number
  transaction_count: number
}

export type AnomalyItem = {
  type: string
  label: string
  amount: string | number
  baseline: string | number
  z_score: string | number
  detected_at: string | null
}

export type NetWorthTrendItem = {
  month: string
  assets: string | number
  liabilities: string | number
  net_worth: string | number
}

export type NetWorth = {
  assets: string | number
  liabilities: string | number
  net_worth: string | number
  monthly_change: string | number
  trend: NetWorthTrendItem[]
}

class AnalyticsService {
  async spendingOverview() {
    return parseJsonResponse<SpendingOverview>(
      await fetch("/api/analytics/spending-overview", { method: "GET", cache: "no-store" })
    )
  }

  async categoryBreakdown() {
    return parseJsonResponse<CategoryBreakdownItem[]>(
      await fetch("/api/analytics/category-breakdown", { method: "GET", cache: "no-store" })
    )
  }

  async incomeBreakdown() {
    return parseJsonResponse<CategoryBreakdownItem[]>(
      await fetch("/api/analytics/income-breakdown", { method: "GET", cache: "no-store" })
    )
  }

  async monthlyTrends() {
    return parseJsonResponse<MonthlyTrendItem[]>(
      await fetch("/api/analytics/monthly-trends", { method: "GET", cache: "no-store" })
    )
  }

  async cashflow(period = "last_12_months") {
    return parseJsonResponse<CashFlowTrendItem[]>(
      await fetch(`/api/analytics/cashflow?period=${period}`, { method: "GET", cache: "no-store" })
    )
  }

  async incomeTrends(period = "last_12_months") {
    return parseJsonResponse<MonthlyTrendItem[]>(
      await fetch(`/api/analytics/income-trends?period=${period}`, {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async expenseTrends(period = "last_12_months") {
    return parseJsonResponse<MonthlyTrendItem[]>(
      await fetch(`/api/analytics/expense-trends?period=${period}`, {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async topMerchants() {
    return parseJsonResponse<TopMerchantItem[]>(
      await fetch("/api/analytics/top-merchants", { method: "GET", cache: "no-store" })
    )
  }

  async anomalies() {
    return parseJsonResponse<AnomalyItem[]>(
      await fetch("/api/analytics/anomalies", { method: "GET", cache: "no-store" })
    )
  }

  async netWorth() {
    return parseJsonResponse<NetWorth>(
      await fetch("/api/analytics/net-worth", { method: "GET", cache: "no-store" })
    )
  }
}

export const analyticsService = new AnalyticsService()
