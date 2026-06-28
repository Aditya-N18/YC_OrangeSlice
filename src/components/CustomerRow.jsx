import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

export function CustomerRow({ customer }) {
  const score = customer.latestScore
  const phaseLabel =
    customer.phase === "enterprise_shift" ? "Enterprise shift detected" : "Monitoring"

  return (
    <Link to={`/customers/${customer.slug}`}>
      <Card className="transition-colors hover:border-primary/30 hover:bg-accent/10">
        <CardContent className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{customer.name}</span>
              <Badge variant="outline" className="text-[10px]">
                {customer.plan}
              </Badge>
              {customer.slug === "canva" && (
                <Badge variant="secondary" className="text-[10px]">
                  Hero demo
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {customer.domain} · {customer.accountOwner} · ${customer.contractValue.toLocaleString()}
            </p>
          </div>
          {score != null ? (
            <div className="text-right">
              <div className="text-lg font-bold text-emerald-400">{score}</div>
              <div className="text-[10px] text-muted-foreground">score</div>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">{phaseLabel}</span>
          )}
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  )
}
