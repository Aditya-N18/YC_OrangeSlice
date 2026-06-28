import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getSignalMeta } from "@/lib/signalMeta"
import { ArrowRight } from "lucide-react"

export function MaturitySignalCard({ signal, compact = false }) {
  const meta = getSignalMeta(signal.id)
  const Icon = meta.icon

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-card/50 p-4 transition-colors hover:bg-card/80",
        meta.border
      )}
    >
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br", meta.gradient)} />
      <div className="relative space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background/70 ring-1 ring-border/50">
            <Icon className={cn("h-4 w-4", meta.iconColor)} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium leading-snug">{signal.title}</p>
            {!compact && (
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Evidence
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {signal.evidence.map((item, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="max-w-full whitespace-normal text-left text-[11px] font-normal leading-snug"
            >
              {item}
            </Badge>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-background/50 px-3 py-2 ring-1 ring-border/40">
          <ArrowRight className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", meta.iconColor)} />
          <p className="text-sm leading-relaxed text-foreground/90">{signal.conclusion}</p>
        </div>
      </div>
    </div>
  )
}
