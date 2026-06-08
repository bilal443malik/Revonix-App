import { cn } from "@/lib/utils"

type TransactionSnippetProps = {
  merchant: string
  amount: string
  time: string
  tone?: "default" | "accent"
}

export function TransactionSnippet({
  merchant,
  amount,
  time,
  tone = "default",
}: TransactionSnippetProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-full border px-4 py-2 text-sm shadow-sm backdrop-blur-sm",
        tone === "accent"
          ? "border-[#d8c59a] bg-[#f5efe0]/95 text-foreground"
          : "border-white/70 bg-white/80 text-foreground"
      )}
    >
      <div>
        <p className="font-medium">{merchant}</p>
        <p className="text-xs text-muted-foreground">{time}</p>
      </div>
      <p className="font-medium">{amount}</p>
    </div>
  )
}
