import type { ReactNode } from "react"

import { FinancialPreviewCard } from "@/components/auth/financial-preview-card"
import { TransactionSnippet } from "@/components/auth/transaction-snippet"
import { cn } from "@/lib/utils"

type PreviewCard = {
  label: string
  value: string
  detail: string
  tone?: "default" | "accent"
}

type Snippet = {
  merchant: string
  amount: string
  time: string
  tone?: "default" | "accent"
}

type AuthLayoutProps = {
  eyebrow: string
  heading: string
  description: string
  note?: string
  children: ReactNode
  previewCards: PreviewCard[]
  snippets: Snippet[]
  className?: string
}

export function AuthLayout({
  eyebrow,
  heading,
  description,
  note,
  children,
  previewCards,
  snippets,
  className,
}: AuthLayoutProps) {
  return (
    <main
      className={cn(
        "min-h-screen bg-[linear-gradient(135deg,#F8F7F4_0%,#F4F0E7_48%,#ECE5D5_100%)] text-foreground",
        className
      )}
    >
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative overflow-hidden px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(31,75,67,0.12),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(199,169,107,0.16),transparent_28%)]" />
          <div className="relative flex h-full flex-col justify-between rounded-[36px] border border-white/60 bg-white/50 p-6 shadow-soft backdrop-blur-[8px] sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary">
                {eyebrow}
              </p>
              <h1 className="mt-6 max-w-xl font-display text-5xl leading-[0.92] text-foreground sm:text-6xl lg:text-7xl">
                {heading}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                {description}
              </p>
            </div>

            <div className="mt-12 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-4">
                {previewCards.map((card, index) => (
                  <div
                    key={card.label}
                    className={cn(index === 0 ? "animate-drift" : index === 1 ? "animate-glow" : "")}
                  >
                    <FinancialPreviewCard {...card} />
                  </div>
                ))}
              </div>
              <div className="relative overflow-hidden rounded-[28px] border border-white/70 bg-[#fcfbf7]/90 p-4 shadow-soft">
                <div className="absolute inset-x-8 top-3 h-px bg-[linear-gradient(90deg,transparent,rgba(31,75,67,0.25),transparent)] animate-shimmer" />
                <div className="space-y-3">
                  {snippets.map((snippet, index) => (
                    <div
                      key={`${snippet.merchant}-${snippet.time}`}
                      className={cn(index === 0 ? "translate-x-0" : index === 1 ? "translate-x-2" : "translate-x-4")}
                    >
                      <TransactionSnippet {...snippet} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {note ? (
              <p className="mt-8 text-sm text-muted-foreground">{note}</p>
            ) : null}
          </div>
        </section>

        <section className="flex items-center px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
          <div className="w-full">{children}</div>
        </section>
      </div>
    </main>
  )
}
