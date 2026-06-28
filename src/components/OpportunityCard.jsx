import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { getSignalMeta, scoreTone } from "@/lib/signalMeta"
import { ArrowUpRight, DollarSign, User } from "lucide-react"

export function OpportunityCard({ opportunity }) {
  const {
    customer,
    enterpriseReadinessScore,
    potentialArr,
    executiveSummary,
    maturitySignals,
    recommendedProducts,
    status,
    shouldContactNow,
  } = opportunity

  const tone = scoreTone(enterpriseReadinessScore)
  const topSignal = maturitySignals?.[0]
  const signalMeta = topSignal ? getSignalMeta(topSignal.id) : null
  const SignalIcon = signalMeta?.icon

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-border/60 bg-card/80 transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5">
      <CardHeader className="space-y-3 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-lg font-semibold">{customer?.name ?? "Unknown"}</h3>
              {status === "new" && <Badge variant="warning">New</Badge>}
              {shouldContactNow && (
                <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                  Ready
                </Badge>
              )}
            </div>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <User className="h-3 w-3" />
              {customer?.accountOwner ?? "—"} · {customer?.domain}
            </p>
          </div>
          <div
            className={cn(
              "flex shrink-0 flex-col items-center rounded-xl border bg-background/80 px-3 py-2 ring-1",
              tone.ring
            )}
          >
            <span className={cn("text-2xl font-bold tabular-nums leading-none", tone.className)}>
              {enterpriseReadinessScore}
            </span>
            <span className="text-[10px] text-muted-foreground">score</span>
          </div>
        </div>

        <p className="line-clamp-3 font-serif text-sm leading-relaxed text-muted-foreground">
          {executiveSummary}
        </p>
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pb-2">
        {topSignal && (
          <div className="rounded-lg border border-border/50 bg-muted/15 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-medium">
              {SignalIcon && <SignalIcon className={cn("h-3.5 w-3.5", signalMeta.iconColor)} />}
              {topSignal.title}
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
              {topSignal.conclusion}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {recommendedProducts?.slice(0, 3).map((p) => (
            <Badge key={p.product} variant="secondary" className="text-[10px] font-normal">
              {p.product}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="mt-auto flex items-center justify-between border-t border-border/40 bg-muted/10 px-4 py-3">
        <span className="flex items-center gap-1 text-sm font-semibold text-emerald-400">
          <DollarSign className="h-4 w-4" />+${potentialArr.toLocaleString()}
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary">
          View deal
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </CardFooter>
    </Card>
  )
}
