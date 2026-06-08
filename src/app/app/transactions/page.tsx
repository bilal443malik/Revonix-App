"use client"

import { useDeferredValue, useEffect, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeft,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileUp,
  FileText,
  Loader2,
  PlusCircle,
  ReceiptText,
  Search,
  Trash2,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { accountsService } from "@/services/accounts.service"
import { categoriesService } from "@/services/categories.service"
import { receiptsService, type ReceiptUploadResponse } from "@/services/receipts.service"
import {
  transactionsService,
  type Transaction,
  type TransactionCreateInput,
  type TransactionImportResponse,
  type TransactionType,
} from "@/services/transactions.service"

const pageSize = 12
const todayIso = new Date().toISOString().slice(0, 10)

function currency(value: string | number, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

function amountClass(transaction: Transaction) {
  if (transaction.type === "income") {
    return "text-[#1f4b43]"
  }
  if (transaction.type === "expense") {
    return "text-[#7a2f2f]"
  }
  return "text-[#6f6a62]"
}

export default function TransactionsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const receiptInputRef = useRef<HTMLInputElement>(null)
  const { user, loading } = useAuth()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<TransactionType | "all">("all")
  const [sortBy, setSortBy] = useState<"transaction_date" | "merchant" | "amount" | "category">(
    "transaction_date"
  )
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [importResult, setImportResult] = useState<TransactionImportResponse | null>(null)
  const [receiptResult, setReceiptResult] = useState<ReceiptUploadResponse | null>(null)
  const [manualTransaction, setManualTransaction] = useState<TransactionCreateInput>({
    account_id: "",
    category_id: null,
    transaction_date: todayIso,
    merchant: "",
    amount: "",
    type: "income",
    category: "Salary",
    currency: "USD",
  })
  const deferredSearch = useDeferredValue(search)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, router, user])

  const transactionsQuery = useQuery({
    queryKey: ["transactions", { page, deferredSearch, typeFilter, sortBy, sortDir }],
    queryFn: () =>
      transactionsService.list({
        page,
        page_size: pageSize,
        search: deferredSearch,
        type: typeFilter,
        sort_by: sortBy,
        sort_dir: sortDir,
      }),
    enabled: Boolean(user),
  })

  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: () => accountsService.list(),
    enabled: Boolean(user),
  })

  const incomeCategoriesQuery = useQuery({
    queryKey: ["categories", "income"],
    queryFn: () => categoriesService.list("income"),
    enabled: Boolean(user),
  })

  const expenseCategoriesQuery = useQuery({
    queryKey: ["categories", "expense"],
    queryFn: () => categoriesService.list("expense"),
    enabled: Boolean(user),
  })

  const importMutation = useMutation({
    mutationFn: (file: File) => transactionsService.importCsv(file),
    onSuccess: (result) => {
      setImportResult(result)
      queryClient.invalidateQueries({ queryKey: ["transactions"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] })
    },
  })

  const createMutation = useMutation({
    mutationFn: () => transactionsService.create(manualTransaction),
    onSuccess: () => {
      setManualTransaction({
        account_id: "",
        category_id: null,
        transaction_date: todayIso,
        merchant: "",
        amount: "",
        type: "income",
        category: "Salary",
        currency: "USD",
      })
      queryClient.invalidateQueries({ queryKey: ["transactions"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
      queryClient.invalidateQueries({ queryKey: ["budgets"] })
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] })
      queryClient.invalidateQueries({ queryKey: ["accounts"] })
      queryClient.invalidateQueries({ queryKey: ["categories"] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => transactionsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] })
    },
  })

  const receiptUploadMutation = useMutation({
    mutationFn: (file: File) => receiptsService.upload(file),
    onSuccess: (result) => {
      setReceiptResult(result)
    },
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed] px-6">
        <div className="w-full max-w-md rounded-lg border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f4b43]">
            Revonix
          </p>
          <p className="mt-3 text-2xl font-semibold text-[#161616]">Loading transactions.</p>
        </div>
      </main>
    )
  }

  const transactions = transactionsQuery.data?.items ?? []
  const total = transactionsQuery.data?.total ?? 0
  const totalPages = transactionsQuery.data?.total_pages ?? 0
  const accounts = accountsQuery.data ?? []
  const categoryOptions =
    manualTransaction.type === "income"
      ? incomeCategoriesQuery.data ?? []
      : manualTransaction.type === "expense"
        ? expenseCategoriesQuery.data ?? []
        : []

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#161616]">
      <header className="border-b border-[#ded8cc] bg-[#fbfaf6]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <Link href="/app" className="flex items-center gap-3 text-sm font-medium text-[#1f4b43]">
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <p className="hidden text-sm text-[#6f6a62] sm:block">{user.email}</p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="flex flex-col justify-between gap-4 border-b border-[#ded8cc] pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">
              Transactions
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
              Transaction ledger
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
              Import, review, and organize the financial events that power your dashboard.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) {
                  importMutation.mutate(file)
                }
                event.currentTarget.value = ""
              }}
            />
            <input
              ref={receiptInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) {
                  receiptUploadMutation.mutate(file)
                }
                event.currentTarget.value = ""
              }}
            />
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="mr-2 h-4 w-4" />
              )}
              Import CSV
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => receiptInputRef.current?.click()}
              disabled={receiptUploadMutation.isPending}
            >
              {receiptUploadMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileText className="mr-2 h-4 w-4" />
              )}
              Upload receipt
            </Button>
          </div>
        </section>

        {importResult ? (
          <section className="mt-5 rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="grid gap-3 text-sm sm:grid-cols-4">
              <div>
                <p className="text-[#6f6a62]">Imported</p>
                <p className="mt-1 text-xl font-semibold">{importResult.imported_count}</p>
              </div>
              <div>
                <p className="text-[#6f6a62]">Skipped</p>
                <p className="mt-1 text-xl font-semibold">{importResult.skipped_count}</p>
              </div>
              <div>
                <p className="text-[#6f6a62]">Duplicates</p>
                <p className="mt-1 text-xl font-semibold">{importResult.duplicate_count}</p>
              </div>
              <div>
                <p className="text-[#6f6a62]">Row errors</p>
                <p className="mt-1 text-xl font-semibold">{importResult.errors.length}</p>
              </div>
            </div>
            {importResult.errors.length > 0 ? (
              <div className="mt-4 max-h-36 overflow-auto rounded-md bg-[#fbf4e8] p-3 text-sm">
                {importResult.errors.map((error) => (
                  <p key={`${error.row_number}-${error.message}`} className="text-[#7a4a1b]">
                    Row {error.row_number}: {error.message}
                  </p>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {receiptResult || receiptUploadMutation.error ? (
          <section className="mt-5 rounded-lg border border-[#ded8cc] bg-white p-4 text-sm shadow-sm">
            {receiptResult ? (
              <div>
                <p className="font-semibold text-[#1f4b43]">Receipt uploaded</p>
                <p className="mt-1 text-[#6f6a62]">
                  {receiptResult.file_upload.original_filename} is stored for future matching and
                  OCR workflows.
                </p>
              </div>
            ) : receiptUploadMutation.error instanceof Error ? (
              <p className="text-[#7a2f2f]">{receiptUploadMutation.error.message}</p>
            ) : null}
          </section>
        ) : null}

        <section className="mt-5 rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Add manual transaction</h2>
              <p className="mt-1 text-sm text-[#6f6a62]">
                Record income like salary or rental payments, plus one-off manual expenses.
              </p>
            </div>
            <PlusCircle className="h-5 w-5 text-[#1f4b43]" />
          </div>
          <form
            className="mt-4 grid gap-3 lg:grid-cols-[0.9fr_1fr_1fr_0.8fr_0.9fr_0.9fr_auto]"
            onSubmit={(event) => {
              event.preventDefault()
              createMutation.mutate()
            }}
          >
            <input
              type="date"
              value={manualTransaction.transaction_date}
              onChange={(event) =>
                setManualTransaction((current) => ({
                  ...current,
                  transaction_date: event.target.value,
                }))
              }
              className="rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              required
            />
            <select
              value={manualTransaction.account_id}
              onChange={(event) =>
                setManualTransaction((current) => ({
                  ...current,
                  account_id: event.target.value,
                }))
              }
              className="rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
              required
            >
              <option value="">Select account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
            <input
              value={manualTransaction.merchant}
              onChange={(event) =>
                setManualTransaction((current) => ({ ...current, merchant: event.target.value }))
              }
              placeholder="Salary details, landlord, client, merchant"
              className="rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              required
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={manualTransaction.amount}
              onChange={(event) =>
                setManualTransaction((current) => ({ ...current, amount: event.target.value }))
              }
              placeholder="Amount"
              className="rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              required
            />
            <select
              value={manualTransaction.type}
              onChange={(event) => {
                const nextType = event.target.value as TransactionType
                setManualTransaction((current) => ({
                  ...current,
                  type: nextType,
                  category_id: null,
                  category: null,
                }))
              }}
              className="rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="transfer">Transfer</option>
            </select>
            <select
              value={manualTransaction.category_id ?? ""}
              onChange={(event) =>
                setManualTransaction((current) => {
                  const category = categoryOptions.find((item) => item.id === event.target.value)
                  return {
                    ...current,
                    category_id: event.target.value || null,
                    category: category?.name ?? null,
                  }
                })
              }
              className="rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
              disabled={manualTransaction.type === "transfer"}
            >
              <option value="">Select category</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Add
            </Button>
          </form>
          {createMutation.error instanceof Error ? (
            <p className="mt-3 text-sm text-[#7a2f2f]">{createMutation.error.message}</p>
          ) : null}
        </section>

        <section className="mt-5 rounded-lg border border-[#ded8cc] bg-white shadow-sm">
          <div className="grid gap-3 border-b border-[#ede7db] p-4 lg:grid-cols-[1fr_auto_auto_auto]">
            <div className="flex items-center gap-2 rounded-md border border-[#ded8cc] px-3 py-2">
              <Search className="h-4 w-4 text-[#8c857a]" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Search merchant, category, account"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#8c857a]"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value as TransactionType | "all")
                setPage(1)
              }}
              className="rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="all">All types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
              <option value="transfer">Transfers</option>
            </select>

            <select
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as typeof sortBy)
                setPage(1)
              }}
              className="rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="transaction_date">Date</option>
              <option value="merchant">Merchant</option>
              <option value="amount">Amount</option>
              <option value="category">Category</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSortDir((current) => (current === "asc" ? "desc" : "asc"))
                setPage(1)
              }}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#ded8cc] px-3 py-2 text-sm font-medium hover:bg-[#f7f4ed]"
            >
              <ArrowUpDown className="h-4 w-4" />
              {sortDir === "asc" ? "Ascending" : "Descending"}
            </button>
          </div>

          {transactionsQuery.isError ? (
            <div className="p-6 text-sm text-[#7a4a1b]">
              Transactions could not be loaded. Check that the backend is running.
            </div>
          ) : transactionsQuery.isLoading ? (
            <div className="grid min-h-80 place-items-center p-8 text-sm text-[#6f6a62]">
              <Loader2 className="mb-3 h-5 w-5 animate-spin text-[#1f4b43]" />
              Loading ledger
            </div>
          ) : transactions.length === 0 ? (
            <div className="grid min-h-80 place-items-center p-8 text-center">
              <div className="max-w-sm">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                  <ReceiptText className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-base font-semibold">No matching transactions</h2>
                <p className="mt-2 text-sm leading-6 text-[#6f6a62]">
                  Import a CSV or adjust your filters to populate the ledger.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#ede7db] bg-[#fbfaf6] text-left text-xs uppercase tracking-[0.12em] text-[#6f6a62]">
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Merchant</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Account</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 text-right font-semibold">Amount</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ede7db]">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-[#fbfaf6]">
                      <td className="whitespace-nowrap px-4 py-3 text-[#6f6a62]">
                        {formatDate(transaction.transaction_date)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{transaction.merchant}</p>
                        {transaction.description ? (
                          <p className="mt-1 max-w-xs truncate text-xs text-[#8c857a]">
                            {transaction.description}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">{transaction.category ?? "Uncategorized"}</td>
                      <td className="px-4 py-3 text-[#6f6a62]">
                        {transaction.account_name ?? transaction.source}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#f4f0e7] px-2 py-1 text-xs font-medium capitalize">
                          {transaction.type}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold ${amountClass(transaction)}`}>
                        {currency(transaction.amount, transaction.currency)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(transaction.id)}
                          disabled={deleteMutation.isPending}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8c857a] hover:bg-[#fbf4e8] hover:text-[#7a2f2f] disabled:opacity-50"
                          aria-label={`Delete ${transaction.merchant}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[#ede7db] px-4 py-3 text-sm text-[#6f6a62] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {total.toLocaleString()} transactions
              {totalPages ? ` · page ${page} of ${totalPages}` : ""}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-md border border-[#ded8cc] px-3 py-2 font-medium text-[#161616] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={!totalPages || page >= totalPages}
                className="inline-flex items-center gap-1 rounded-md border border-[#ded8cc] px-3 py-2 font-medium text-[#161616] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
