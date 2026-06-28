import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { PIPELINE_STEPS } from "@/lib/pipeline"
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react"

const stepMeta = Object.fromEntries(PIPELINE_STEPS.map((s) => [s.id, s]))

const icons = {
  running: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
}

export function AgentTimeline({ runs }) {
  if (!runs?.length) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        Workflow log empty — run the AI Growth Engineer pipeline to journal each backend
        step here in realtime.
      </p>
    )
  }

  return (
    <ol className="relative ml-3 space-y-0 border-l border-border pl-6">
      {runs.map((run, i) => {
        const Icon = icons[run.status] ?? Circle
        const meta = stepMeta[run.step]
        const isLast = i === runs.length - 1

        return (
          <li key={run._id} className={cn("pb-5", isLast && "pb-0")}>
            <span
              className={cn(
                "absolute -left-[13px] flex h-6 w-6 items-center justify-center rounded-full border bg-background",
                run.status === "completed" && "border-emerald-500/50 text-emerald-400",
                run.status === "running" && "border-primary/50 text-primary",
                run.status === "failed" && "border-destructive/50 text-destructive"
              )}
            >
              <Icon
                className={cn("h-3.5 w-3.5", run.status === "running" && "animate-spin")}
              />
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">
                {meta?.label ?? run.step.replace(/_/g, " ")}
              </span>
              <Badge variant="outline" className="text-[10px] capitalize">
                {run.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{run.message}</p>
            {meta?.backend && (
              <p className="mt-1 font-mono text-[10px] text-muted-foreground/60">
                {meta.backend}
              </p>
            )}
            {run.detail && (
              <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
                {run.detail}
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
