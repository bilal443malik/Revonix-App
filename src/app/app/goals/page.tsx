"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Flag, Loader2, Pencil, Target, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { goalsService, type Goal, type GoalInput } from "@/services/goals.service"

const goalTypes = [
  "Emergency Fund",
  "Vacation",
  "New Car",
  "House",
  "Education",
  "Investment",
  "Retirement",
  "Custom",
]

const emptyForm: GoalInput = {
  title: "",
  description: "",
  goal_type: "Emergency Fund",
  target_amount: "",
  current_amount: "0",
  target_date: "",
  status: "active",
}

function currency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value))
}

export default function GoalsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, loading } = useAuth()
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [form, setForm] = useState<GoalInput>(emptyForm)

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [loading, router, user])

  const goalsQuery = useQuery({
    queryKey: ["goals"],
    queryFn: () => goalsService.list(),
    enabled: Boolean(user),
  })

  const saveMutation = useMutation({
    mutationFn: () =>
      editingGoal ? goalsService.update(editingGoal.id, form) : goalsService.create(form),
    onSuccess: () => {
      setEditingGoal(null)
      setForm(emptyForm)
      queryClient.invalidateQueries({ queryKey: ["goals"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => goalsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
    },
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed]">
        <p className="text-2xl font-semibold">Loading goals.</p>
      </main>
    )
  }

  const goals = goalsQuery.data ?? []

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
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">Goals</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">Financial milestones</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Track emergency funds, vacations, investments, retirement, and custom plans.
          </p>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
          <form className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
            <h2 className="text-base font-semibold">{editingGoal ? "Edit goal" : "Create goal"}</h2>
            <input
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              className="mt-5 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Emergency Fund"
              required
            />
            <select
              value={form.goal_type}
              onChange={(event) => setForm((current) => ({ ...current, goal_type: event.target.value }))}
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              {goalTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <textarea
              value={form.description ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              className="mt-3 min-h-20 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Why this goal matters"
            />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.target_amount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, target_amount: event.target.value }))
                }
                className="rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
                placeholder="Target amount"
                required
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.current_amount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, current_amount: event.target.value }))
                }
                className="rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
                placeholder="Current amount"
                required
              />
            </div>
            <input
              type="date"
              value={form.target_date ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, target_date: event.target.value }))
              }
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
            />
            <div className="mt-5 flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingGoal ? "Save" : "Create"}
              </Button>
              {editingGoal ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingGoal(null)
                    setForm(emptyForm)
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          <div className="grid gap-3 md:grid-cols-2">
            {goals.map((goal) => (
              <article key={goal.id} className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                      <Target className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-semibold">{goal.title}</h2>
                      <p className="mt-1 text-sm text-[#6f6a62]">{goal.goal_type}</p>
                    </div>
                  </div>
                  <Flag className="h-4 w-4 text-[#c7a96b]" />
                </div>
                <div className="mt-5 h-2 rounded-full bg-[#eee9df]">
                  <div
                    className="h-full rounded-full bg-[#1f4b43]"
                    style={{ width: `${Math.min(Number(goal.progress_percentage), 100)}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[#8c857a]">Progress</p>
                    <p className="font-semibold">{Number(goal.progress_percentage).toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-[#8c857a]">Remaining</p>
                    <p className="font-semibold">{currency(goal.remaining_amount)}</p>
                  </div>
                  <div>
                    <p className="text-[#8c857a]">Monthly required</p>
                    <p className="font-semibold">{currency(goal.monthly_required_savings)}</p>
                  </div>
                  <div>
                    <p className="text-[#8c857a]">Target</p>
                    <p className="font-semibold">{goal.target_date ?? "Flexible"}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGoal(goal)
                      setForm({
                        title: goal.title,
                        description: goal.description ?? "",
                        goal_type: goal.goal_type,
                        target_amount: String(goal.target_amount),
                        current_amount: String(goal.current_amount),
                        target_date: goal.target_date ?? "",
                        status: goal.status,
                      })
                    }}
                    className="grid h-8 w-8 place-items-center rounded-md border border-[#ded8cc] text-[#1f4b43]"
                    aria-label={`Edit ${goal.title}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(goal.id)}
                    className="grid h-8 w-8 place-items-center rounded-md border border-[#ded8cc] text-[#7a2f2f]"
                    aria-label={`Delete ${goal.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
