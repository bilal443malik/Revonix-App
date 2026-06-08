"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, CircleDollarSign, LockKeyhole, Palette, ReceiptText, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import {
  categoriesService,
  type Category,
  type CategoryInput,
  type CategoryType,
} from "@/services/categories.service"

const colors = ["#1f4b43", "#7a4a1b", "#7a2f2f", "#315f7d", "#76623f", "#4f5f46"]
const icons = ["ReceiptText", "CircleDollarSign", "Palette", "ShoppingBag", "Landmark"]

const emptyForm: CategoryInput = {
  name: "",
  type: "expense",
  icon: "ReceiptText",
  color: "#1f4b43",
}

export default function CategoriesPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, loading } = useAuth()
  const [activeType, setActiveType] = useState<CategoryType>("expense")
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [form, setForm] = useState<CategoryInput>(emptyForm)

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [loading, router, user])

  const categoriesQuery = useQuery({
    queryKey: ["categories", activeType],
    queryFn: () => categoriesService.list(activeType),
    enabled: Boolean(user),
  })

  const refreshCategories = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] })
    queryClient.invalidateQueries({ queryKey: ["transactions"] })
    queryClient.invalidateQueries({ queryKey: ["analytics"] })
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      editingCategory
        ? categoriesService.update(editingCategory.id, {
            name: form.name,
            icon: form.icon,
            color: form.color,
          })
        : categoriesService.create(form),
    onSuccess: () => {
      setEditingCategory(null)
      setForm({ ...emptyForm, type: activeType })
      refreshCategories()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesService.delete(id),
    onSuccess: refreshCategories,
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed]">
        <p className="text-2xl font-semibold">Loading categories.</p>
      </main>
    )
  }

  const categories = categoriesQuery.data ?? []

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
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">Categories</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">Income and expense taxonomy</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Give analytics and future AI workflows a clean, user-scoped category system.
          </p>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.72fr_1.28fr]">
          <form className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
            <h2 className="text-base font-semibold">{editingCategory ? "Edit category" : "Create category"}</h2>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="mt-5 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none"
              placeholder="Category name"
              required
            />
            <select
              value={form.type}
              disabled={Boolean(editingCategory)}
              onChange={(event) =>
                setForm((current) => ({ ...current, type: event.target.value as CategoryType }))
              }
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <div className="mt-4 grid grid-cols-6 gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, color }))}
                  className="h-8 rounded-md border border-[#ded8cc]"
                  style={{ background: color }}
                  aria-label={`Use ${color}`}
                />
              ))}
            </div>
            <select
              value={form.icon ?? "ReceiptText"}
              onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
              className="mt-3 w-full rounded-md border border-[#ded8cc] bg-white px-3 py-2 text-sm outline-none"
            >
              {icons.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
            <div className="mt-5 flex gap-2">
              <Button type="submit">{editingCategory ? "Save" : "Create"}</Button>
              {editingCategory ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingCategory(null)
                    setForm({ ...emptyForm, type: activeType })
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          <section className="rounded-lg border border-[#ded8cc] bg-white p-4 shadow-sm">
            <div className="flex gap-2">
              {(["expense", "income"] as CategoryType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setActiveType(type)
                    setForm({ ...emptyForm, type })
                    setEditingCategory(null)
                  }}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    activeType === type ? "bg-[#1f4b43] text-white" : "bg-[#f4f0e7] text-[#6f6a62]"
                  }`}
                >
                  {type === "expense" ? "Expense" : "Income"}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {categories.map((category) => (
                <article key={category.id} className="rounded-md border border-[#ede7db] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <span
                        className="grid h-10 w-10 place-items-center rounded-md text-white"
                        style={{ background: category.color ?? "#1f4b43" }}
                      >
                        {category.type === "income" ? (
                          <CircleDollarSign className="h-5 w-5" />
                        ) : (
                          <ReceiptText className="h-5 w-5" />
                        )}
                      </span>
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="mt-1 text-sm capitalize text-[#6f6a62]">{category.type}</p>
                      </div>
                    </div>
                    {category.is_default ? (
                      <LockKeyhole className="h-4 w-4 text-[#8c857a]" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(category.id)}
                        className="text-[#7a2f2f]"
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(category)
                      setForm({
                        name: category.name,
                        type: category.type,
                        icon: category.icon,
                        color: category.color,
                      })
                    }}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#1f4b43]"
                  >
                    <Palette className="h-4 w-4" />
                    Customize
                  </button>
                </article>
              ))}
            </div>
          </section>
        </section>
      </div>
    </main>
  )
}
