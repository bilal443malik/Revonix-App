"use client"

import { useMemo, useState, useTransition, type FormEvent } from "react"
import { ArrowRight, LockKeyhole, Sparkles } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { AuthLayout } from "@/components/auth/auth-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import { validateEmail } from "@/features/auth/validation"

export default function LoginPage() {
  const router = useRouter()
  const { login, loading } = useAuth()
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState<string | null>(null)

  const previewCards = useMemo(
    () => [
      {
        label: "Monthly spend",
        value: "$4,820",
        detail: "Down 6.2% from the previous cycle.",
      },
      {
        label: "Cash runway",
        value: "9.4 months",
        detail: "Modeled from recurring inflows and outflows.",
        tone: "accent" as const,
      },
      {
        label: "Risk posture",
        value: "Balanced",
        detail: "Healthy buffer with no overdraft signals.",
      },
    ],
    []
  )

  const snippets = useMemo(
    () => [
      { merchant: "Rent Escrow", amount: "-$1,420", time: "Today · 8:14 AM" },
      { merchant: "Treasury Sweep", amount: "+$2,900", time: "Today · 9:03 AM", tone: "accent" as const },
      { merchant: "Grocer", amount: "-$84.12", time: "Yesterday · 7:11 PM" },
    ],
    []
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const emailError = validateEmail(form.email)
    if (emailError) {
      setError(emailError)
      return
    }

    if (!form.password.trim()) {
      setError("Password is required.")
      return
    }

    try {
      await login({
        email: form.email,
        password: form.password,
      })
      startTransition(() => {
        router.push("/app")
      })
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Unable to sign in.")
    }
  }

  return (
    <AuthLayout
      eyebrow="Secure session access"
      heading="Money should make sense."
      description="Track the numbers that matter with a session model built for a real finance product, not a toy dashboard."
      note="Authentication is isolated behind a secure browser cookie so future AI features can personalize responsibly."
      previewCards={previewCards}
      snippets={snippets}
    >
      <Card className="mx-auto w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <LockKeyhole className="h-5 w-5 text-primary" />
            Welcome back
          </CardTitle>
          <CardDescription>Sign in to your financial workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="john@example.com"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="••••••••"
              />
            </div>

            {error ? (
              <div className="rounded-2xl border border-[#d7c1a0] bg-[#fbf4e8] px-4 py-3 text-sm text-foreground">
                {error}
              </div>
            ) : null}

            <Button className="w-full" type="submit" disabled={loading || isPending}>
              {loading || isPending ? "Signing in..." : "Access workspace"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-border bg-[#f8f4ea] px-4 py-3 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-[#b59042]" />
            Session state is persisted securely for the browser, not exposed to localStorage.
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4 text-sm">
            <p className="text-muted-foreground">Need an account?</p>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-full bg-[#E9E4DB] px-4 py-2 font-medium text-foreground transition-colors hover:bg-[#dfd8ca]"
            >
              Register
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
