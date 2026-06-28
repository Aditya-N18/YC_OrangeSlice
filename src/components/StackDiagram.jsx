import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const STACK_LAYERS = [
  {
    label: "Frontend",
    items: ["React · Vite", "Realtime Convex subscriptions"],
    color: "text-foreground",
  },
  {
    label: "Orchestration",
    items: ["Convex Workflow", "Durable step journal · auto-resume"],
    color: "text-primary",
  },
  {
    label: "Intelligence",
    items: ["OpenAI structured JSON", "Orange Slice enrichment"],
    color: "text-sky-400",
  },
  {
    label: "Data",
    items: ["Convex DB", "20-account portfolio · opportunities · agentRuns"],
    color: "text-amber-400",
  },
  {
    label: "Integrations",
    items: ["HubSpot · Attio · Slack · Gmail via Orange Slice OAuth"],
    color: "text-emerald-400",
  },
]

export function StackDiagram() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">What runs under the hood</CardTitle>
        <p className="text-sm text-muted-foreground">
          SignalFlow at {STACK_AGENCY} — each layer is real infrastructure, not mock UI.
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {STACK_LAYERS.map((layer, i) => (
          <div key={layer.label} className="relative">
            {i < STACK_LAYERS.length - 1 && (
              <div className="absolute left-4 top-10 bottom-0 w-px bg-border" aria-hidden />
            )}
            <div className="flex gap-3 rounded-lg border border-border/50 bg-muted/10 p-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-background text-xs font-bold text-muted-foreground">
                {i + 1}
              </div>
              <div>
                <p className={`text-sm font-semibold ${layer.color}`}>{layer.label}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {layer.items.map((item) => (
                    <Badge key={item} variant="secondary" className="text-[10px] font-normal">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export const STACK_AGENCY = "Vertex Security"
