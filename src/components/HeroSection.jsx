import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play, Shield } from "lucide-react"

export function HeroSection({
  agencyName = "Vertex Security",
  accountCount = 0,
  pipelineArr = 0,
  opportunityCount = 0,
  onSimulate,
  simulateBusy = false,
  hasData = false,
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/15 via-transparent to-transparent" />
      <div className="relative grid gap-8 p-6 md:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/40 text-primary">
              <Shield className="mr-1 h-3 w-3" />
              Cybersecurity GTM Platform
            </Badge>
            <Badge variant="secondary">Deployed at {agencyName}</Badge>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              SignalFlow
            </h1>
            <p className="mt-2 max-w-xl text-lg text-muted-foreground">
              Your AI Growth Engineer — monitors the full account book, detects
              enterprise readiness shifts, and runs a durable pipeline from
              evidence → enrichment → reasoning → CRM sync.
            </p>
          </div>

          <p className="text-sm text-muted-foreground">
            Built for cybersecurity vendors scaling expansion revenue without
            hiring another army of AEs. Every step below maps to a real Convex
            workflow action you can watch live during demo.
          </p>

          {hasData && (
            <div className="flex flex-wrap gap-4 pt-1 text-sm">
              <Stat label="Accounts monitored" value={accountCount} />
              <Stat label="Active opportunities" value={opportunityCount} accent />
              <Stat
                label="Expansion pipeline"
                value={`+$${pipelineArr.toLocaleString()}`}
                accent
              />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border/60 bg-card/80 p-5 backdrop-blur-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Live demo path
          </p>
          <ol className="mt-3 space-y-2 text-sm">
            <DemoStep n={1} text="Seed 20-account portfolio (Convex)" />
            <DemoStep n={2} text="Browse pre-scored inbox opportunities" />
            <DemoStep
              n={3}
              text="Simulate Canva enterprise shift → watch pipeline"
              highlight
            />
            <DemoStep n={4} text="Review AI output + HubSpot/Attio/Slack sync" />
          </ol>
          {onSimulate && (
            <Button
              className="mt-4 w-full"
              onClick={onSimulate}
              disabled={simulateBusy || !hasData}
            >
              <Play className="h-4 w-4" />
              {simulateBusy ? "Pipeline running…" : "Run live pipeline on Canva"}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value, accent = false }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-xl font-semibold tabular-nums ${accent ? "text-emerald-400" : ""}`}>
        {value}
      </p>
    </div>
  )
}

function DemoStep({ n, text, highlight = false }) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          highlight
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {n}
      </span>
      <span className={highlight ? "font-medium text-foreground" : "text-muted-foreground"}>
        {text}
      </span>
    </li>
  )
}
