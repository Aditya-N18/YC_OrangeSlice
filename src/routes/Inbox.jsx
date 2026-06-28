import { Link, useNavigate } from "react-router-dom"
import { useMutation, useQuery } from "convex/react"
import { api } from "../../convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { OpportunityCard } from "@/components/OpportunityCard"
import { CustomerRow } from "@/components/CustomerRow"
import { HeroSection } from "@/components/HeroSection"
import { PipelineFlow } from "@/components/PipelineFlow"
import { PlatformActivityFeed } from "@/components/PlatformActivityFeed"
import { StackDiagram, STACK_AGENCY } from "@/components/StackDiagram"
import { Database, Flame, Play } from "lucide-react"
import { useState } from "react"
import { isPipelineLive, derivePipelineState } from "@/lib/pipeline"

export function Inbox() {
  const navigate = useNavigate()
  const customers = useQuery(api.customers.list)
  const opportunities = useQuery(api.opportunities.list)
  const recentRuns = useQuery(api.agentRuns.listRecent, { limit: 20 })

  const canva = customers?.find((c) => c.slug === "canva")
  const canvaRuns = useQuery(
    api.agentRuns.listByCustomer,
    canva ? { customerId: canva._id } : "skip"
  )

  const runSeed = useMutation(api.customers.runSeed)
  const simulate = useMutation(api.simulate.simulateEnterpriseShift)

  const [busy, setBusy] = useState(null)

  const handleSeed = async () => {
    setBusy("seed")
    try {
      await runSeed()
    } finally {
      setBusy(null)
    }
  }

  const handleSimulate = async () => {
    setBusy("simulate")
    try {
      await simulate({ slug: "canva" })
      navigate("/customers/canva")
    } finally {
      setBusy(null)
    }
  }

  const isLoading = customers === undefined

  const portfolioStats = customers
    ? {
        accounts: customers.length,
        pipelineArr: opportunities?.reduce((sum, o) => sum + o.potentialArr, 0) ?? 0,
        readyToContact: opportunities?.filter((o) => o.shouldContactNow).length ?? 0,
      }
    : null

  const pipelineLive = isPipelineLive(derivePipelineState(canvaRuns))

  return (
    <div className="space-y-8">
      <HeroSection
        agencyName={STACK_AGENCY}
        accountCount={portfolioStats?.accounts ?? 0}
        pipelineArr={portfolioStats?.pipelineArr ?? 0}
        opportunityCount={opportunities?.length ?? 0}
        onSimulate={handleSimulate}
        simulateBusy={busy === "simulate"}
        hasData={Boolean(customers?.length)}
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleSeed} disabled={busy !== null}>
          <Database className="h-4 w-4" />
          {busy === "seed" ? "Seeding…" : "Seed 20-account portfolio"}
        </Button>
        <Button size="sm" onClick={handleSimulate} disabled={busy !== null || !customers?.length}>
          <Play className="h-4 w-4" />
          {busy === "simulate" ? "Starting pipeline…" : "Simulate Canva · watch live"}
        </Button>
        {pipelineLive && (
          <Link to="/customers/canva">
            <Button variant="secondary" size="sm">
              View live pipeline →
            </Button>
          </Link>
        )}
      </div>

      {!customers?.length && !isLoading && (
        <Card className="border-dashed border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Get started
            </CardTitle>
            <CardDescription>
              Seed the portfolio first — then run the live Canva pipeline to populate the
              activity feed and integration sync panels.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {(canvaRuns?.length > 0 || customers?.length > 0) && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Live Pipeline</h2>
            {pipelineLive && <Badge variant="warning">Running</Badge>}
          </div>
          <PipelineFlow runs={canvaRuns} customerName={canva?.name ?? "Canva"} showExecutionLog={Boolean(canvaRuns?.length)} />
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <PlatformActivityFeed runs={recentRuns} />
        <StackDiagram />
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-semibold">Expansion Inbox</h2>
          {opportunities?.length > 0 && (
            <Badge variant="warning">{opportunities.length}</Badge>
          )}
        </div>

        {opportunities === undefined && (
          <div className="space-y-3">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {opportunities?.length === 0 && customers?.length > 0 && (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Pre-seeded opportunities appear after seeding. Run the Canva simulation for a
              7th live-scored opportunity.
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {opportunities?.map((opp) => (
            <Link key={opp._id} to={`/customers/${opp.customer?.slug}`} className="block h-full">
              <OpportunityCard opportunity={opp} />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Account Portfolio</h2>
          {customers?.length > 0 && (
            <span className="text-sm text-muted-foreground">{customers.length} monitored</span>
          )}
        </div>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {customers?.map((c) => (
              <CustomerRow key={c._id} customer={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
