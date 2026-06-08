import { cn } from "@/lib/utils"

type FinancialPreviewCardProps = {
  label: string
  value: string
  detail: string
  tone?: "default" | "accent"
}

export function FinancialPreviewCard({
  label,
  value,
  detail,
  tone = "default",
}: FinancialPreviewCardProps) {
  return (
    <div
      className={cn(
        "rounded-[24px] border p-4 shadow-sm backdrop-blur-sm transition-transform duration-300",
        tone === "accent"
          ? "border-[#d8c59a] bg-[#f4efe1] text-foreground"
          : "border-white/50 bg-white/70 text-foreground"
      )}
    >
      <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl leading-none">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
    </div>
  )
}
