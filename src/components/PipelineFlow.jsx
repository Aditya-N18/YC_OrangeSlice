import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  derivePipelineState,
  formatStepTime,
  isPipelineLive,
  pipelineProgress,
  WORKFLOW_META,
} from "@/lib/pipeline"
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react"
import { AgentExecutionLog } from "@/components/AgentExecutionLog"

const statusStyles = {
  idle: "border-border/60 bg-muted/20 text-muted-foreground",
  pending: "border-amber-500/30 bg-amber-500/5 text-amber-400",
  running: "border-primary/50 bg-primary/10 text-primary ring-2 ring-primary/20",
  completed: "border-emerald-500/40 bg-emerald-500/5 text-emerald-400",
  failed: "border-destructive/40 bg-destructive/5 text-destructive",
}

const statusIcons = {
  idle: Circle,
  pending: Circle,
  running: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
}

export function PipelineFlow({ runs, customerName, compact = false, showExecutionLog = true }) {
  const steps = derivePipelineState(runs)
  const live = isPipelineLive(steps)
  const progress = pipelineProgress(steps)
  const WorkflowIcon = WORKFLOW_META.icon

  return (
    <div className="space-y-4">
    <Card className={cn(live && "border-primary/40 shadow-lg shadow-primary/5")}>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <WorkflowIcon className="h-4 w-4 text-primary" />
              {WORKFLOW_META.label}
              {live && <Badge variant="warning">Live</Badge>}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {customerName
                ? `Processing ${customerName} · ${WORKFLOW_META.engine}`
                : WORKFLOW_META.engine}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums text-primary">{progress}%</p>
            <p className="text-xs text-muted-foreground">complete</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className={compact ? "pb-4" : ""}>
        <div
          className={cn(
            "grid gap-3",
            compact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5" : "grid-cols-1 lg:grid-cols-5"
          )}
        >
          {steps.map((step, index) => {
            const Icon = step.icon
            const StatusIcon = statusIcons[step.status] ?? Circle
            const isLast = index === steps.length - 1

            return (
              <div key={step.id} className="relative">
                {!isLast && (
                  <div
                    className="absolute left-1/2 top-8 hidden h-px w-full bg-border lg:block"
                    aria-hidden
                  />
                )}
                <div
                  className={cn(
                    "relative flex flex-col rounded-xl border p-3 transition-all",
                    statusStyles[step.status]
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-background/80">
                      <Icon className="h-4 w-4" />
                    </div>
                    <StatusIcon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        step.status === "running" && "animate-spin"
                      )}
                    />
                  </div>

                  <p className="mt-2 text-sm font-semibold">{step.shortLabel}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-90">
                    {step.message}
                  </p>

                  {step.detail && (
                    <p className="mt-2 line-clamp-2 font-mono text-[10px] opacity-70">
                      {step.detail}
                    </p>
                  )}

                  <div className="mt-auto space-y-1.5 pt-2">
                    {step.integrations?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {step.integrations.map((name) => (
                          <Badge
                            key={name}
                            variant="outline"
                            className="text-[9px] px-1 py-0"
                          >
                            {name}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {step.sources?.length > 0 && step.status === "idle" && (
                      <p className="text-[10px] opacity-60">
                        {step.sources.join(" · ")}
                      </p>
                    )}
                    <p className="font-mono text-[9px] opacity-50">{step.backend}</p>
                    {step.updatedAt && (
                      <p className="text-[9px] opacity-50">
                        {formatStepTime(step.updatedAt)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
    {showExecutionLog && (
      <AgentExecutionLog runs={runs} customerName={customerName} />
    )}
    </div>
  )
}
