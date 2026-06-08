"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CalendarClock, Loader2, Repeat2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { useAuth } from "@/contexts/AuthContext"
import { subscriptionsService } from "@/services/subscriptions.service"

function currency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export default function SubscriptionsPage() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, router, user])

  const subscriptionsQuery = useQuery({
    queryKey: ["subscriptions"],
    queryFn: () => subscriptionsService.list(),
    enabled: Boolean(user),
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed] px-6">
        <div className="w-full max-w-md rounded-lg border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-2xl font-semibold text-[#161616]">Detecting subscriptions.</p>
        </div>
      </main>
    )
  }

  const subscriptions = subscriptionsQuery.data ?? []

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
            Subscriptions
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
            Recurring payments
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Monthly subscriptions are detected from repeated merchants, similar amounts, and
            recurring billing dates.
          </p>
        </section>

        <section className="mt-6 rounded-lg border border-[#ded8cc] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#ede7db] px-4 py-3">
            <div>
              <h2 className="text-base font-semibold">Detected subscriptions</h2>
              <p className="mt-1 text-sm text-[#6f6a62]">
                Refreshed automatically from transaction history.
              </p>
            </div>
            <Repeat2 className="h-5 w-5 text-[#1f4b43]" />
          </div>

          {subscriptionsQuery.isLoading ? (
            <div className="grid min-h-72 place-items-center p-8 text-sm text-[#6f6a62]">
              <Loader2 className="mb-3 h-5 w-5 animate-spin text-[#1f4b43]" />
              Scanning recurring merchants
            </div>
          ) : subscriptions.length ? (
            <div className="divide-y divide-[#ede7db]">
              {subscriptions.map((subscription) => (
                <article
                  key={subscription.id}
                  className="grid gap-4 px-4 py-4 md:grid-cols-[1fr_auto_auto_auto]"
                >
                  <div>
                    <h3 className="font-semibold">{subscription.merchant_name}</h3>
                    <p className="mt-1 text-sm text-[#6f6a62]">
                      {subscription.status} recurring payment
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8c857a]">Amount</p>
                    <p className="mt-1 font-semibold">{currency(subscription.avg_amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8c857a]">Frequency</p>
                    <p className="mt-1 font-semibold capitalize">{subscription.frequency}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#6f6a62]">
                    <CalendarClock className="h-4 w-4 text-[#1f4b43]" />
                    {formatDate(subscription.last_detected_at)}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-72 place-items-center p-8 text-center">
              <div className="max-w-sm">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-md bg-[#edf3ef] text-[#1f4b43]">
                  <Repeat2 className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-base font-semibold">No subscriptions detected yet</h2>
                <p className="mt-2 text-sm leading-6 text-[#6f6a62]">
                  Import a few months of transaction history to reveal monthly recurring payments.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
