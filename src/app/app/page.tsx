"use client"

import { useEffect, useTransition } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowRight,
  BarChart3,
  CircleDollarSign,
  Landmark,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  ReceiptText,
  Repeat2,
  Search,
  Store,
  Tags,
  Target,
  TrendingUp,
  UserRound,
  WalletCards,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { analyticsService } from "@/services/analytics.service"
import { budgetsService } from "@/services/budgets.service"
import { dashboardService, type DashboardSummary } from "@/services/dashboard.service"

const emptySummary: DashboardSummary = {
  total_spending: "0.00",
  transactions_count: 0,
  categories_count: 0,
  monthly_spending: "0.00",
  recent_transactions: [],
  spending_composition: [],
}

function currency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function initials(name: string | null | undefined, email: string) {
  const source = name?.trim() || email
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export default function AppLandingPage() {
  const router = useRouter()
  const { user, logout, loading } = useAuth()
  const [isPending, startTransition] = useTransition()
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: () => dashboardService.getSummary(),
    enabled: Boolean(user),
  })
  const overviewQuery = useQuery({
    queryKey: ["analytics", "spending-overview"],
    queryFn: () => analyticsService.spendingOverview(),
    enabled: Boolean(user),
  })
  const trendsQuery = useQuery({
    queryKey: ["analytics", "cashflow"],
    queryFn: () => analyticsService.cashflow(),
    enabled: Boolean(user),
  })
  const categoriesQuery = useQuery({
    queryKey: ["analytics", "category-breakdown"],
    queryFn: () => analyticsService.categoryBreakdown(),
    enabled: Boolean(user),
  })
  const incomeCategoriesQuery = useQuery({
    queryKey: ["analytics", "income-breakdown"],
    queryFn: () => analyticsService.incomeBreakdown(),
    enabled: Boolean(user),
  })
  const merchantsQuery = useQuery({
    queryKey: ["analytics", "top-merchants"],
    queryFn: () => analyticsService.topMerchants(),
    enabled: Boolean(user),
  })
  const budgetSummaryQuery = useQuery({
    queryKey: ["budgets", "summary"],
    queryFn: () => budgetsService.summary(),
    enabled: Boolean(user),
  })
  const netWorthQuery = useQuery({
    queryKey: ["analytics", "net-worth"],
    queryFn: () => analyticsService.netWorth(),
    enabled: Boolean(user),
  })

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, router, user])

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed] px-6">
        <div className="w-full max-w-md rounded-lg border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f4b43]">
            Revonix
          </p>
          <p className="mt-3 text-2xl font-semibold text-[#161616]">Opening your workspace.</p>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#eee9df]">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#1f4b43]" />
          </div>
        </div>
      </main>
    )
  }

  async function handleLogout() {
    await logout()
    startTransition(() => {
      router.push("/login")
    })
  }

  const summary = summaryQuery.data ?? emptySummary
  const overview = overviewQuery.data
  const cashflow = trendsQuery.data ?? []
  const categoryBreakdown = categoriesQuery.data ?? []
  const incomeBreakdown = incomeCategoriesQuery.data ?? []
  const topMerchants = merchantsQuery.data ?? []
  const budgetHealth = budgetSummaryQuery.data ?? []
  const netWorth = netWorthQuery.data
  const maxCashflow = Math.max(
    ...cashflow.flatMap((trend) => [Number(trend.income), Number(trend.expenses)]),
    1
  )
  const unhealthyBudgets = budgetHealth.filter((budget) => budget.status !== "healthy")
  const metrics = [
    {
      label: "Total income",
      value: currency(overview?.total_income ?? 0),
      detail: "Tracked inflows",
      icon: CircleDollarSign,
    },
    {
      label: "Total expenses",
      value: currency(overview?.total_expenses ?? summary.total_spending),
      detail: "Tracked outflows",
      icon: ReceiptText,
    },
    {
      label: "Net income",
      value: currency(overview?.net_income ?? 0),
      detail: "Income minus expenses",
      icon: TrendingUp,
    },
    {
      label: "Savings rate",
      value: `${Number(overview?.savings_rate ?? 0).toFixed(1)}%`,
      detail: "Current month",
      icon: BarChart3,
    },
    {
      label: "Net worth",
      value: currency(netWorth?.net_worth ?? overview?.current_net_worth ?? 0),
      detail: "Assets minus liabilities",
      icon: Landmark,
    },
    {
      label: "Cash flow",
      value: currency(overview?.monthly_cash_flow ?? 0),
      detail: "This month",
      icon: WalletCards,
    },
    {
      label: "Active goals",
      value: (overview?.active_goals ?? 0).toLocaleString(),
      detail: "Open milestones",
      icon: Target,
    },
    {
      label: "Subscriptions",
      value: (overview?.active_subscriptions ?? 0).toLocaleString(),
      detail: "Detected recurring",
      icon: Repeat2,
    },
  ]

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#161616]">
      <header className="border-b border-[#ded8cc] bg-[#fbfaf6]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <Link href="/app" className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-[#1f4b43] text-sm font-semibold text-white">
              R
            </span>
            <span>
              <span className="block text-sm font-semibold">Revonix</span>
              <span className="block text-xs text-[#6f6a62]">Finance workspace</span>
            </span>
          </Link>

          <nav className="hidden items-center rounded-md border border-[#ded8cc] bg-white p-1 text-sm shadow-sm md:flex">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 font-medium text-[#1f4b43]"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              href="/app/transactions"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <ReceiptText className="h-4 w-4" />
              Transactions
            </Link>
            <Link
              href="/app/accounts"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <Landmark className="h-4 w-4" />
              Accounts
            </Link>
            <Link
              href="/app/budgets"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <PiggyBank className="h-4 w-4" />
              Budgets
            </Link>
            <Link
              href="/app/subscriptions"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <Repeat2 className="h-4 w-4" />
              Subscriptions
            </Link>
            <Link
              href="/app/categories"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <Tags className="h-4 w-4" />
              Categories
            </Link>
            <Link
              href="/app/goals"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <Target className="h-4 w-4" />
              Goals
            </Link>
            <Link
              href="/app/profile"
              className="inline-flex items-center gap-2 rounded px-3 py-1.5 text-[#6f6a62] hover:bg-[#f4f0e7] hover:text-[#161616]"
            >
              <UserRound className="h-4 w-4" />
              Profile
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/app/profile"
              className="grid h-9 w-9 place-items-center overflow-hidden rounded-md border border-[#ded8cc] bg-white text-sm font-semibold text-[#1f4b43]"
              aria-label="Open profile"
            >
              {user.profile_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.profile_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                initials(user.full_name, user.email)
              )}
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user.full_name ?? "Account"}</p>
              <p className="text-xs text-[#6f6a62]">{user.email}</p>
            </div>
            <Button variant="ghost" onClick={handleLogout} disabled={isPending}>
              <LogOut className="mr-2 h-4 w-4" />
              {isPending ? "Signing out..." : "Log out"}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="flex flex-col justify-between gap-6 border-b border-[#ded8cc] pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">
              Dashboard
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
              Welcome back, {user.full_name ?? "there"}.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
              A clear view of spending, activity, and categories as your financial data grows.
            </p>
          </div>

          <div className="flex w-full items-center gap-2 rounded-lg border border-[#ded8cc] bg-white px-3 py-2 shadow-sm lg:w-80">
            <Search className="h-4 w-4 text-[#8c857a]" />
            <span className="text-sm text-[#8c857a]">Search transactions</span>
          </div>
        </section>

        {summaryQuery.isError ? (
          <div className="mt-6 rounded-lg border border-[#d7c1a0] bg-[#fbf4e8] px-4 py-3 text-sm text-[#161616]">
            Dashboard data could not be loaded. Your session is still active.
          </div>
        ) : null}

        <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon
            return (
              <div
                key={metric.label}
                className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#6f6a62]">{metric.label}</p>
                  <span className="grid h-8 w-8 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-5 text-2xl font-semibold">
                  {summaryQuery.isLoading ? "..." : metric.value}
                </p>
                <p className="mt-1 text-xs text-[#8c857a]">{metric.detail}</p>
              </div>
            )
          })}
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Income vs expense</h2>
                <p className="mt-1 text-sm text-[#6f6a62]">Last 12 months of cash flow.</p>
              </div>
              <BarChart3 className="h-5 w-5 text-[#1f4b43]" />
            </div>
            <div className="mt-6 flex h-56 items-end gap-2">
              {cashflow.map((trend) => (
                <div key={trend.month} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-44 w-full items-end gap-1 rounded-md bg-[#f4f0e7] px-1">
                    <div
                      className="w-1/2 rounded-md bg-[#1f4b43]"
                      style={{
                        height: `${Math.max((Number(trend.income) / maxCashflow) * 100, 4)}%`,
                      }}
                    />
                    <div
                      className="w-1/2 rounded-md bg-[#c7a96b]"
                      style={{
                        height: `${Math.max((Number(trend.expenses) / maxCashflow) * 100, 4)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-[#6f6a62]">{trend.month.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Budget health</h2>
                <p className="mt-1 text-sm text-[#6f6a62]">
                  {unhealthyBudgets.length ? "Needs attention" : "Healthy categories"}
                </p>
              </div>
              <PiggyBank className="h-5 w-5 text-[#1f4b43]" />
            </div>
            <div className="mt-5 space-y-3">
              {budgetHealth.length ? (
                budgetHealth.slice(0, 4).map((budget) => (
                  <div key={budget.category}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{budget.category}</span>
                      <span className="capitalize">{budget.status}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#eee9df]">
                      <div
                        className={`h-full rounded-full ${
                          budget.status === "exceeded"
                            ? "bg-[#7a2f2f]"
                            : budget.status === "warning"
                              ? "bg-[#c7a96b]"
                              : "bg-[#1f4b43]"
                        }`}
                        style={{ width: `${Math.min(Number(budget.usage_percentage), 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <Link
                  href="/app/budgets"
                  className="block rounded-lg border border-[#ded8cc] bg-[#fbfaf6] p-4 text-sm text-[#6f6a62]"
                >
                  Create budgets to track category health.
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-lg border border-[#ded8cc] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#ede7db] px-4 py-3">
              <div>
                <h2 className="text-base font-semibold">Recent transactions</h2>
                <p className="mt-1 text-sm text-[#6f6a62]">Newest activity will appear here.</p>
              </div>
              <Link
                href="/app/transactions"
                className="inline-flex items-center gap-2 rounded-md border border-[#ded8cc] px-3 py-2 text-sm font-medium hover:bg-[#f7f4ed]"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {summary.recent_transactions.length > 0 ? (
              <div className="divide-y divide-[#ede7db]">
                {summary.recent_transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="grid grid-cols-[1fr_auto] gap-4 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{transaction.merchant}</p>
                      <p className="mt-1 text-[#6f6a62]">
                        {transaction.category ?? "Uncategorized"} · {transaction.transaction_date}
                      </p>
                    </div>
                    <p className="font-medium">{currency(transaction.amount)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid min-h-72 place-items-center px-6 py-10 text-center">
                <div className="max-w-sm">
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                    <WalletCards className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">No transactions yet</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6f6a62]">
                    Import financial activity to populate the ledger and unlock real dashboard
                    analytics.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#ded8cc] bg-[#1f4b43] p-4 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Spending composition</h2>
                <p className="mt-1 text-sm text-[#d6e2dc]">Category mix for tracked spend.</p>
              </div>
              <BarChart3 className="h-5 w-5 text-[#c7a96b]" />
            </div>

            <div className="mt-6 space-y-3">
              {categoryBreakdown.length > 0 ? (
                categoryBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span>{item.category}</span>
                      <span>{currency(item.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-[#c7a96b]"
                        style={{ width: `${Math.min(Number(item.percentage), 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-white/15 bg-white/5 p-4">
                  <p className="text-sm font-medium">Waiting for categorized spend</p>
                  <p className="mt-2 text-sm leading-6 text-[#d6e2dc]">
                    Categories will render here once transactions are imported and classified.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Income breakdown</h2>
                <p className="mt-1 text-sm text-[#6f6a62]">Where money is coming from.</p>
              </div>
              <CircleDollarSign className="h-5 w-5 text-[#1f4b43]" />
            </div>
            <div className="mt-6 space-y-3">
              {incomeBreakdown.length ? (
                incomeBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span>{item.category}</span>
                      <span>{currency(item.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#eee9df]">
                      <div
                        className="h-full rounded-full bg-[#1f4b43]"
                        style={{ width: `${Math.min(Number(item.percentage), 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-lg border border-[#ded8cc] bg-[#fbfaf6] p-4 text-sm text-[#6f6a62]">
                  Income categories appear after manual income or CSV income imports.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Net worth trend</h2>
                <p className="mt-1 text-sm text-[#6f6a62]">Monthly snapshots from accounts.</p>
              </div>
              <Landmark className="h-5 w-5 text-[#1f4b43]" />
            </div>
            <div className="mt-6 flex h-44 items-end gap-2">
              {(netWorth?.trend ?? []).map((point) => {
                const maxNetWorth = Math.max(
                  ...(netWorth?.trend ?? []).map((trendPoint) =>
                    Math.abs(Number(trendPoint.net_worth))
                  ),
                  1
                )
                return (
                  <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-32 w-full items-end rounded-md bg-[#f4f0e7]">
                      <div
                        className="w-full rounded-md bg-[#315f7d]"
                        style={{
                          height: `${Math.max((Math.abs(Number(point.net_worth)) / maxNetWorth) * 100, 4)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] text-[#6f6a62]">{point.month.slice(5)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Top merchants</h2>
              <p className="mt-1 text-sm text-[#6f6a62]">Highest spend merchants by analytics.</p>
            </div>
            <Store className="h-5 w-5 text-[#1f4b43]" />
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            {topMerchants.length ? (
              topMerchants.map((merchant) => (
                <div key={merchant.merchant} className="rounded-md border border-[#ede7db] p-3">
                  <p className="truncate text-sm font-semibold">{merchant.merchant}</p>
                  <p className="mt-2 text-xl font-semibold">{currency(merchant.total_spend)}</p>
                  <p className="mt-1 text-xs text-[#6f6a62]">
                    {merchant.transaction_count} transactions
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#6f6a62]">Top merchants appear after spending data exists.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
