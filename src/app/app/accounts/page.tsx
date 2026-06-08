"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Building2, CreditCard, Landmark, Loader2, Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { accountsService, type Account, type AccountInput, type AccountType } from "@/services/accounts.service"

const accountTypes: AccountType[] = [
  "checking",
  "savings",
  "cash",
  "credit_card",
  "business",
  "investment",
  "loan",
  "emi",
  "debt",
]

const emptyForm: AccountInput = {
  name: "",
  account_type: "checking",
  institution_name: "",
  current_balance: "",
  currency: "USD",
  is_active: true,
}

function currency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function accountIcon(type: AccountType) {
  if (type === "credit_card") return CreditCard
  if (type === "investment" || type === "business") return Building2
  return Landmark
}

export default function AccountsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, loading } = useAuth()
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [form, setForm] = useState<AccountInput>(emptyForm)

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [loading, router, user])

  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: () => accountsService.list(true),
    enabled: Boolean(user),
  })

  const saveMutation = useMutation({
    mutationFn: () =>
      editingAccount
        ? accountsService.update(editingAccount.id, form)
        : accountsService.create(form),
    onSuccess: () => {
      setEditingAccount(null)
      setForm(emptyForm)
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => accountsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
    },
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed]">
        <p className="text-2xl font-semibold">Loading accounts.</p>
      </main>
    )
  }

  const accounts = accountsQuery.data ?? []
  const assets = accounts.filter((account) => !["credit_card", "loan", "emi", "debt"].includes(account.account_type))
  const liabilities = accounts.filter((account) => ["credit_card", "loan", "emi", "debt"].includes(account.account_type))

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
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">Accounts</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">Your money map</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Organize cash, banking, cards, investments, and debts into user-scoped accounts.
          </p>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.78fr_1.22fr]">
          <form className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
            <h2 className="text-base font-semibold">{editingAccount ? "Edit account" : "Create account"}</h2>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="mt-5 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Checking Account"
              required
            />
            <select
              value={form.account_type}
              onChange={(event) =>
                setForm((current) => ({ ...current, account_type: event.target.value as AccountType }))
              }
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              {accountTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replace("_", " ")}
                </option>
              ))}
            </select>
            <input
              value={form.institution_name ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, institution_name: event.target.value }))
              }
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Institution name"
            />
            <input
              type="number"
              step="0.01"
              value={form.current_balance}
              onChange={(event) =>
                setForm((current) => ({ ...current, current_balance: event.target.value }))
              }
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Current balance"
              required
            />
            <div className="mt-5 flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingAccount ? "Save" : "Create"}
              </Button>
              {editingAccount ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingAccount(null)
                    setForm(emptyForm)
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          <div className="space-y-5">
            {[
              ["Assets", assets],
              ["Liabilities", liabilities],
            ].map(([label, group]) => (
              <section key={label as string} className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
                <h2 className="text-base font-semibold">{label as string}</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {(group as Account[]).map((account) => {
                    const Icon = accountIcon(account.account_type)
                    return (
                      <article key={account.id} className="rounded-md border border-[#ede7db] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                              <Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <h3 className="font-semibold">{account.name}</h3>
                              <p className="mt-1 text-sm capitalize text-[#6f6a62]">
                                {account.account_type.replace("_", " ")}
                              </p>
                            </div>
                          </div>
                          <span className={`text-xs ${account.is_active ? "text-[#1f4b43]" : "text-[#8c857a]"}`}>
                            {account.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="mt-5 text-2xl font-semibold">{currency(account.current_balance)}</p>
                        <p className="mt-1 text-sm text-[#6f6a62]">{account.institution_name ?? "No institution"}</p>
                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAccount(account)
                              setForm({
                                name: account.name,
                                account_type: account.account_type,
                                institution_name: account.institution_name ?? "",
                                current_balance: String(account.current_balance),
                                currency: account.currency,
                                is_active: account.is_active,
                              })
                            }}
                            className="grid h-8 w-8 place-items-center rounded-md border border-[#ded8cc] text-[#1f4b43]"
                            aria-label={`Edit ${account.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {account.is_active ? (
                            <button
                              type="button"
                              onClick={() => deleteMutation.mutate(account.id)}
                              className="grid h-8 w-8 place-items-center rounded-md border border-[#ded8cc] text-[#7a2f2f]"
                              aria-label={`Deactivate ${account.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : null}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
