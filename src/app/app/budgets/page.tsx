"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { budgetsService, type Budget, type BudgetSummaryItem } from "@/services/budgets.service"

function currency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function statusClass(status: BudgetSummaryItem["status"]) {
  if (status === "exceeded") {
    return "border-[#d8b5aa] bg-[#fbf0ed] text-[#7a2f2f]"
  }
  if (status === "warning") {
    return "border-[#dfc58d] bg-[#fbf4e8] text-[#7a4a1b]"
  }
  return "border-[#c7d8cf] bg-[#edf3ef] text-[#1f4b43]"
}

const emptyForm = {
  category: "",
  monthly_limit: "",
  warning_threshold_percentage: "80",
}

export default function BudgetsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, loading } = useAuth()
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, router, user])

  const budgetsQuery = useQuery({
    queryKey: ["budgets"],
    queryFn: () => budgetsService.list(),
    enabled: Boolean(user),
  })

  const summaryQuery = useQuery({
    queryKey: ["budgets", "summary"],
    queryFn: () => budgetsService.summary(),
    enabled: Boolean(user),
  })

  const refreshBudgets = () => {
    queryClient.invalidateQueries({ queryKey: ["budgets"] })
    queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    queryClient.invalidateQueries({ queryKey: ["analytics"] })
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        category: form.category,
        monthly_limit: form.monthly_limit,
        warning_threshold_percentage: form.warning_threshold_percentage,
      }
      return editingBudget
        ? budgetsService.update(editingBudget.id, payload)
        : budgetsService.create(payload)
    },
    onSuccess: () => {
      setEditingBudget(null)
      setForm(emptyForm)
      refreshBudgets()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => budgetsService.delete(id),
    onSuccess: refreshBudgets,
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed] px-6">
        <div className="w-full max-w-md rounded-lg border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-2xl font-semibold text-[#161616]">Loading budgets.</p>
        </div>
      </main>
    )
  }

  const summaries = summaryQuery.data ?? []
  const budgets = budgetsQuery.data ?? []
  const summaryByCategory = new Map(summaries.map((item) => [item.category, item]))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    saveMutation.mutate()
  }

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#161616]">
      <header className="border-b border-[#ded8cc] bg-[#fbfaf6]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
          <Link href="/app" className="flex items-center gap-3 text-sm font-medium text-[#1f4b43]">
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <p className="text-sm text-[#6f6a62]">{user.email}</p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <section className="border-b border-[#ded8cc] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">
            Budgets
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
            Monthly budget controls
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Set category limits that analytics and future AI workflows can query directly.
          </p>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <form
            className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm"
            onSubmit={handleSubmit}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                {editingBudget ? "Edit budget" : "Create budget"}
              </h2>
              <Plus className="h-5 w-5 text-[#1f4b43]" />
            </div>
            <label className="mt-5 block text-sm font-medium" htmlFor="category">
              Category
            </label>
            <input
              id="category"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              className="mt-2 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none focus:border-[#1f4b43]"
              placeholder="Food"
              required
            />
            <label className="mt-4 block text-sm font-medium" htmlFor="monthly_limit">
              Monthly limit
            </label>
            <input
              id="monthly_limit"
              type="number"
              min="1"
              step="0.01"
              value={form.monthly_limit}
              onChange={(event) =>
                setForm((current) => ({ ...current, monthly_limit: event.target.value }))
              }
              className="mt-2 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none focus:border-[#1f4b43]"
              required
            />
            <label className="mt-4 block text-sm font-medium" htmlFor="warning">
              Warning threshold %
            </label>
            <input
              id="warning"
              type="number"
              min="1"
              max="100"
              step="1"
              value={form.warning_threshold_percentage}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  warning_threshold_percentage: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none focus:border-[#1f4b43]"
              required
            />
            {saveMutation.error instanceof Error ? (
              <p className="mt-4 text-sm text-[#7a2f2f]">{saveMutation.error.message}</p>
            ) : null}
            <div className="mt-5 flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingBudget ? "Save budget" : "Create budget"}
              </Button>
              {editingBudget ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingBudget(null)
                    setForm(emptyForm)
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          <div className="space-y-3">
            {budgets.length ? (
              budgets.map((budget) => {
                const summary = summaryByCategory.get(budget.category)
                const usage = Number(summary?.usage_percentage ?? 0)
                return (
                  <article
                    key={budget.id}
                    className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold">{budget.category}</h2>
                          {summary ? (
                            <span className={`rounded-md border px-2 py-1 text-xs font-medium ${statusClass(summary.status)}`}>
                              {summary.status}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-[#6f6a62]">
                          {currency(summary?.spent ?? 0)} spent of {currency(budget.monthly_limit)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBudget(budget)
                            setForm({
                              category: budget.category,
                              monthly_limit: String(budget.monthly_limit),
                              warning_threshold_percentage: String(
                                budget.warning_threshold_percentage
                              ),
                            })
                          }}
                          className="grid h-9 w-9 place-items-center rounded-md border border-[#ded8cc] text-[#1f4b43] hover:bg-[#edf3ef]"
                          aria-label={`Edit ${budget.category} budget`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(budget.id)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-[#ded8cc] text-[#7a2f2f] hover:bg-[#fbf0ed]"
                          aria-label={`Delete ${budget.category} budget`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 h-2 rounded-full bg-[#eee9df]">
                      <div
                        className={`h-full rounded-full ${
                          summary?.status === "exceeded"
                            ? "bg-[#7a2f2f]"
                            : summary?.status === "warning"
                              ? "bg-[#c7a96b]"
                              : "bg-[#1f4b43]"
                        }`}
                        style={{ width: `${Math.min(usage, 100)}%` }}
                      />
                    </div>
                    <div className="mt-3 flex justify-between text-sm text-[#6f6a62]">
                      <span>{usage.toFixed(1)}% used</span>
                      <span>{currency(summary?.remaining ?? budget.monthly_limit)} remaining</span>
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="rounded-lg border border-[#ded8cc] bg-white p-8 text-center shadow-sm">
                <h2 className="text-base font-semibold">No budgets yet</h2>
                <p className="mt-2 text-sm text-[#6f6a62]">
                  Create your first category limit to unlock budget health analytics.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
