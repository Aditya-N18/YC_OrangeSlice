import { useEffect, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { TracingBeam } from "@/components/ui/tracing-beam"
import { cn } from "@/lib/utils"
import {
  getActiveAccordionSteps,
  groupRunsForExecutionLog,
  isExecutionLive,
  substepLabel,
} from "@/lib/executionLog"
import { formatStepTime, WORKFLOW_META } from "@/lib/pipeline"
import {
  CheckCircle2,
  Circle,
  Database,
  FileCode2,
  Loader2,
  Terminal,
  XCircle,
} from "lucide-react"

const statusIcon = {
  idle: Circle,
  pending: Circle,
  running: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
}

const runtimeVariant = {
  Query: "outline",
  Action: "secondary",
  Mutation: "warning",
  Workflow: "outline",
}

function getSubstepIcon(id) {
  if (id.includes("openai") || id === "signals") return Terminal
  if (id.includes("hubspot") || id.includes("attio") || id.includes("slack")) return FileCode2
  return Database
}

function PayloadPreview({ payload }) {
  if (!payload) return null
  const text =
    typeof payload === "string" ? payload : JSON.stringify(payload, null, 2)
  const trimmed = text.length > 1200 ? `${text.slice(0, 1200)}…` : text

  return (
    <pre className="mt-2 max-h-48 overflow-auto rounded-md border bg-background/80 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
      {trimmed}
    </pre>
  )
}

export function AgentExecutionLog({ runs, customerName, className }) {
  const steps = useMemo(() => groupRunsForExecutionLog(runs), [runs])
  const live = isExecutionLive(steps)
  const [openSteps, setOpenSteps] = useState([])

  useEffect(() => {
    setOpenSteps(getActiveAccordionSteps(steps))
  }, [steps, runs?.length, runs?.[runs.length - 1]?.createdAt])

  if (!runs?.length) {
    return (
      <Card className={cn("border-dashed", className)}>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Execution log will appear here when the pipeline runs — each line maps to a real
          Convex function call.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn(live && "border-primary/40", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-serif">
          {WORKFLOW_META.label}
          {live && <Badge variant="warning">Running</Badge>}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {customerName
            ? `Executing on ${customerName} — ${WORKFLOW_META.engine}`
            : WORKFLOW_META.engine}
        </p>
      </CardHeader>
      <CardContent>
        <TracingBeam>
          <div className="space-y-1 pl-2 md:pl-0">
            <p className="mb-4 font-serif text-base text-foreground/90">
              {live
                ? "Running the expansion pipeline — watch each backend call complete:"
                : "Pipeline execution log:"}
            </p>

            <Accordion
              type="multiple"
              value={openSteps}
              onValueChange={setOpenSteps}
              className="w-full"
            >
              {steps.map((step) => {
                const StepIcon = step.icon
                const StatusIcon = statusIcon[step.status] ?? Circle
                const hasSubsteps = step.substeps.length > 0
                const done = step.status === "completed"

                return (
                  <AccordionItem
                    key={step.id}
                    value={step.id}
                    className="border-border/40"
                  >
                    <AccordionTrigger className="py-3 hover:no-underline">
                      <div className="flex flex-1 items-start gap-3 text-left">
                        <StatusIcon
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            step.status === "running" && "animate-spin text-primary",
                            step.status === "completed" && "text-emerald-400",
                            step.status === "failed" && "text-destructive"
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StepIcon className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="font-medium">{step.label}</span>
                            {step.runtime && (
                              <Badge
                                variant={runtimeVariant[step.runtime] ?? "outline"}
                                className="text-[10px]"
                              >
                                {step.runtime}
                              </Badge>
                            )}
                            {done && (
                              <span className="flex items-center gap-1 text-xs text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" /> Done
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm text-muted-foreground">{step.message}</p>
                        </div>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent>
                      <div className="ml-7 space-y-3 border-l border-border/50 pl-4">
                        <p className="font-mono text-[11px] text-muted-foreground/80">
                          {step.backend}
                        </p>

                        {hasSubsteps ? (
                          <ul className="space-y-2">
                            {step.substeps.map((sub) => {
                              const SubIcon = getSubstepIcon(sub.id)
                              const SubStatus = statusIcon[sub.status] ?? Circle
                              return (
                                <li
                                  key={sub.id}
                                  className="rounded-lg border border-border/40 bg-muted/10 p-3"
                                >
                                  <div className="flex items-start gap-2">
                                    <SubIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm">{sub.label}</span>
                                        {sub.runtime && (
                                          <Badge variant="outline" className="text-[9px]">
                                            {sub.runtime}
                                          </Badge>
                                        )}
                                        <SubStatus
                                          className={cn(
                                            "h-3 w-3",
                                            sub.status === "running" && "animate-spin text-primary",
                                            sub.status === "completed" && "text-emerald-400"
                                          )}
                                        />
                                        {sub.updatedAt && (
                                          <span className="text-[10px] text-muted-foreground">
                                            {formatStepTime(sub.updatedAt)}
                                          </span>
                                        )}
                                      </div>
                                      <p className="mt-0.5 text-sm text-muted-foreground">
                                        {sub.message}
                                      </p>
                                      {sub.detail && (
                                        <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
                                          {sub.detail}
                                        </p>
                                      )}
                                      <PayloadPreview payload={sub.payload} />
                                    </div>
                                  </div>
                                </li>
                              )
                            })}
                          </ul>
                        ) : (
                          <div className="text-sm text-muted-foreground">
                            {step.detail && (
                              <p className="font-mono text-[11px]">{step.detail}</p>
                            )}
                          </div>
                        )}

                        {step.status === "completed" && hasSubsteps && (
                          <p className="flex items-center gap-1.5 pt-1 text-xs text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Done — {substepLabel(step.substeps[step.substeps.length - 1]?.id)}
                          </p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          </div>
        </TracingBeam>
      </CardContent>
    </Card>
  )
}
