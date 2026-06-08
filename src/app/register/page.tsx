"use client"

import { useMemo, useState, useTransition, type FormEvent } from "react"
import { CheckCircle2, PlusCircle, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { AuthLayout } from "@/components/auth/auth-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import {
  PASSWORD_HINTS,
  getPasswordChecklist,
  validateEmail,
  validatePassword,
} from "@/features/auth/validation"

export default function RegisterPage() {
  const router = useRouter()
  const { register, loading } = useAuth()
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState({ fullName: "", email: "", password: "" })
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const checklist = useMemo(() => getPasswordChecklist(form.password), [form.password])

  const previewCards = useMemo(
    () => [
      {
        label: "Savings rate",
        value: "21%",
        detail: "Built from stable cash flow and low-friction budgeting.",
      },
      {
        label: "Alerts",
        value: "3 rules",
        detail: "Get a signal before your balance becomes a surprise.",
        tone: "accent" as const,
      },
      {
        label: "Automation",
        value: "On track",
        detail: "Recurring actions stay visible, not buried.",
      },
    ],
    []
  )

  const snippets = useMemo(
    () => [
      { merchant: "Emergency Fund", amount: "+$500", time: "Auto-save · 6:00 AM" },
      { merchant: "Investment Sweep", amount: "+$220", time: "Weekly · Mon", tone: "accent" as const },
      { merchant: "Travel Vault", amount: "+$75", time: "Today · 9:30 AM" },
    ],
    []
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const name = form.fullName.trim()
    if (!name) {
      setError("Full name is required.")
      return
    }

    const emailError = validateEmail(form.email)
    if (emailError) {
      setError(emailError)
      return
    }

    const passwordError = validatePassword(form.password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    try {
      await register({
        full_name: name,
        email: form.email,
        password: form.password,
      })
      setSuccess(true)
      startTransition(() => {
        window.setTimeout(() => router.push("/app"), 850)
      })
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Unable to create account.")
    }
  }

  return (
    <AuthLayout
      eyebrow="Create secure access"
      heading="Build a better relationship with your money."
      description="Set up a finance workspace that treats privacy, clarity, and future AI personalization as product constraints, not afterthoughts."
      note="New accounts immediately receive a secure session cookie so the product feels seamless without compromising the browser."
      previewCards={previewCards}
      snippets={snippets}
    >
      <Card className="mx-auto w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <PlusCircle className="h-5 w-5 text-primary" />
            Open your account
          </CardTitle>
          <CardDescription>Everything starts with a secure, verified profile.</CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="space-y-4 rounded-[24px] border border-[#c7d5ca] bg-[#eef6ef] p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Your account is ready.</p>
                  <p className="text-sm text-muted-foreground">
                    Preparing your secure workspace and personal finance profile.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Future AI features can now safely personalize based on your authenticated session.
              </div>
            </div>
          ) : null}

          <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="full-name">Full name</Label>
              <Input
                id="full-name"
                name="full_name"
                autoComplete="name"
                value={form.fullName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, fullName: event.target.value }))
                }
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="john@example.com"
              />
            </div>
            <div>
              <Label htmlFor="register-password">Password</Label>
              <Input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="Create a strong password"
              />
              <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                {PASSWORD_HINTS.map((hint) => {
                  const satisfied =
                    hint === PASSWORD_HINTS[0]
                      ? checklist.length
                      : hint === PASSWORD_HINTS[1]
                        ? checklist.upper
                        : hint === PASSWORD_HINTS[2]
                          ? checklist.lower
                          : checklist.number
                  return (
                    <div
                      key={hint}
                      className="flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-2"
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${satisfied ? "bg-primary" : "bg-[#b7b0a5]"}`}
                      />
                      {hint}
                    </div>
                  )
                })}
              </div>
            </div>

            {error ? (
              <div className="rounded-2xl border border-[#d7c1a0] bg-[#fbf4e8] px-4 py-3 text-sm text-foreground">
                {error}
              </div>
            ) : null}

            <Button className="w-full" type="submit" disabled={loading || isPending}>
              {loading || isPending ? "Creating account..." : "Create secure account"}
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4 text-sm">
            <p className="text-muted-foreground">Already have access?</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full bg-[#E9E4DB] px-4 py-2 font-medium text-foreground transition-colors hover:bg-[#dfd8ca]"
            >
              Back to login
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
