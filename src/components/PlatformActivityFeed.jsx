import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { PIPELINE_STEPS } from "@/lib/pipeline"
import { Activity, CheckCircle2, Loader2, XCircle } from "lucide-react"
import { Link } from "react-router-dom"

const stepLabels = Object.fromEntries(
  PIPELINE_STEPS.map((s) => [s.id, s.shortLabel])
)

export function PlatformActivityFeed({ runs, limit = 12 }) {
  const items = runs?.slice(0, limit) ?? []
  const isLive = items.some((r) => r.status === "running")

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className={cn("h-4 w-4", isLive && "text-primary animate-pulse")} />
          Platform Activity
          {isLive && <Badge variant="warning">Live</Badge>}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Real-time log from Convex <code className="text-xs">agentRuns</code> — every
          workflow step the backend executes.
        </p>
      </CardHeader>
      <CardContent>
        {!items.length ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No workflow activity yet. Run the Canva simulation to populate this feed.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((run) => (
              <ActivityRow key={run._id} run={run} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function ActivityRow({ run }) {
  const Icon =
    run.status === "running"
      ? Loader2
      : run.status === "failed"
        ? XCircle
        : CheckCircle2

  const slug = run.customer?.slug

  return (
    <li className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/10 px-3 py-2.5">
      <Icon
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          run.status === "running" && "animate-spin text-primary",
          run.status === "completed" && "text-emerald-400",
          run.status === "failed" && "text-destructive"
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {slug ? (
            <Link
              to={`/customers/${slug}`}
              className="text-sm font-medium hover:text-primary"
            >
              {run.customer?.name ?? "Unknown"}
            </Link>
          ) : (
            <span className="text-sm font-medium">{run.customer?.name ?? "Unknown"}</span>
          )}
          <Badge variant="outline" className="text-[10px] capitalize">
            {stepLabels[run.step] ?? run.step.replace(/_/g, " ")}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            {new Date(run.createdAt).toLocaleTimeString()}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">{run.message}</p>
        {run.detail && (
          <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground/70">
            {run.detail}
          </p>
        )}
      </div>
    </li>
  )
}
