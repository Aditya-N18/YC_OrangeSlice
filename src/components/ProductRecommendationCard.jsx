import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { DollarSign, Package } from "lucide-react"

export function ProductRecommendationCard({ product, why, confidence, estimatedArr }) {
  const confPct = Math.round(confidence * 100)
  const confColor =
    confPct >= 90 ? "text-emerald-400" : confPct >= 80 ? "text-amber-400" : "text-muted-foreground"

  return (
    <Card className="overflow-hidden border-border/60 bg-card/80 transition-colors hover:border-primary/30 hover:bg-accent/5">
      <CardContent className="p-0">
        <div className="border-b border-border/50 bg-muted/20 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                <Package className="h-4 w-4 text-primary" />
              </div>
              <p className="font-semibold leading-tight">{product}</p>
            </div>
            <Badge variant="outline" className={cn("shrink-0 tabular-nums", confColor)}>
              {confPct}%
            </Badge>
          </div>
        </div>
        <div className="space-y-3 px-4 py-3">
          <p className="text-sm leading-relaxed text-muted-foreground">{why}</p>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-sm font-semibold text-emerald-400">
              <DollarSign className="h-4 w-4" />
              +${estimatedArr.toLocaleString()}
            </span>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Est. incremental ARR
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary/70 transition-all"
              style={{ width: `${confPct}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
