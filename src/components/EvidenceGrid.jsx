import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart3,
  Cloud,
  CreditCard,
  Database,
  Globe,
  Headphones,
  Users,
} from "lucide-react"

const FOLDERS = [
  { id: "telemetry", label: "Telemetry", icon: Cloud, source: "Product telemetry API" },
  { id: "crm", label: "CRM", icon: Users, source: "Account record · Convex" },
  { id: "support", label: "Support", icon: Headphones, source: "Zendesk-style tickets" },
  { id: "analytics", label: "Analytics", icon: BarChart3, source: "Feature adoption DB" },
  { id: "billing", label: "Billing", icon: CreditCard, source: "Contract & renewal" },
  { id: "external", label: "Orange Slice", icon: Globe, source: "External enrichment API" },
]

export function EvidenceGrid({ evidence }) {
  if (!evidence) return null

  const { customer, telemetry, support, features, enrichment } = evidence
  const beforeTelemetry = telemetry?.find((t) => t.label === "before")?.data
  const afterTelemetry = telemetry?.find((t) => t.label === "after")?.data
  const hasShift = Boolean(afterTelemetry && beforeTelemetry !== afterTelemetry)
  const supportAfter =
    support?.find((s) => s.phase === "after") ?? support?.find((s) => s.phase === "before")
  const featuresAfter =
    features?.find((f) => f.phase === "after") ?? features?.find((f) => f.phase === "before")

  const signals = enrichment?.data?.signals ?? enrichment?.data

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="h-4 w-4 text-primary" />
          Evidence Folders
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Six sources assembled by{" "}
          <code className="text-xs">evidence.getBundle</code> before AI reasoning — the
          same data the backend agent reads.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="telemetry">
          <TabsList className="flex h-auto flex-wrap gap-1">
            {FOLDERS.map((f) => (
              <TabsTrigger key={f.id} value={f.id} className="gap-1.5">
                <f.icon className="h-3.5 w-3.5" />
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="telemetry" className="mt-4 space-y-4">
            <SourceTag source="Product telemetry · before/after snapshots" />
            {hasShift ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <TelemetryCard label="Before" data={beforeTelemetry} />
                <TelemetryCard label="After" data={afterTelemetry} highlight />
              </div>
            ) : (
              <TelemetryCard label="Current snapshot" data={beforeTelemetry ?? afterTelemetry} />
            )}
          </TabsContent>

          <TabsContent value="crm" className="mt-4 space-y-3">
            <SourceTag source="CRM account record" />
            <MetricGrid
              items={[
                { label: "Plan", value: customer.plan },
                { label: "ARR", value: `$${customer.contractValue.toLocaleString()}` },
                { label: "Renewal", value: customer.renewalDate },
                { label: "Owner", value: customer.accountOwner },
                {
                  label: "Products",
                  value: customer.productsOwned?.join(", ") ?? "—",
                },
              ]}
            />
          </TabsContent>

          <TabsContent value="support" className="mt-4 space-y-3">
            <SourceTag source="Support ticket themes · buying intent signals" />
            <TicketList tickets={supportAfter?.tickets ?? []} />
          </TabsContent>

          <TabsContent value="analytics" className="mt-4 space-y-3">
            <SourceTag source="In-product feature adoption metrics" />
            <FeatureBars features={featuresAfter?.features ?? {}} />
          </TabsContent>

          <TabsContent value="billing" className="mt-4 space-y-3">
            <SourceTag source="Billing & renewal context" />
            <MetricGrid
              items={[
                { label: "Current plan", value: customer.plan },
                {
                  label: "Annual contract",
                  value: `$${customer.contractValue.toLocaleString()}`,
                },
                { label: "Renewal date", value: customer.renewalDate },
                { label: "Phase", value: customer.phase?.replace(/_/g, " ") },
              ]}
            />
          </TabsContent>

          <TabsContent value="external" className="mt-4 space-y-3">
            <SourceTag source="Orange Slice · Crunchbase · LinkedIn · web search" />
            {enrichment ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Source: {enrichment.source}</Badge>
                  <span className="text-xs text-muted-foreground">
                    Fetched {new Date(enrichment.fetchedAt).toLocaleString()}
                  </span>
                </div>
                {signals && typeof signals === "object" ? (
                  <EnrichmentSignals signals={signals} />
                ) : (
                  <pre className="max-h-64 overflow-auto rounded-lg bg-muted/50 p-3 text-xs">
                    {JSON.stringify(enrichment.data, null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                Not enriched yet — run the pipeline to call{" "}
                <code className="text-xs">enrichWithOrangeSlice</code>
              </p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function SourceTag({ source }) {
  return (
    <p className="text-xs text-muted-foreground">
      <span className="font-medium text-foreground/80">Backend source:</span> {source}
    </p>
  )
}

function TelemetryCard({ label, data, highlight = false }) {
  if (!data) return null
  const assets = data.assetInventory ?? {}
  const totalAssets = Object.values(assets).reduce((a, b) => a + (Number(b) || 0), 0)

  return (
    <div
      className={`rounded-xl border p-4 ${highlight ? "border-primary/40 bg-primary/5" : "bg-muted/10"}`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <Stat label="K8s clusters" value={data.kubernetesClusters} />
        <Stat label="Total assets" value={totalAssets.toLocaleString()} />
        <Stat label="Cloud" value={(data.cloudProviders ?? []).join(", ")} />
        <Stat label="Identity" value={(data.identityProviders ?? []).join(", ")} />
      </div>
      {data.securityArchitecture && (
        <div className="mt-3 flex flex-wrap gap-1">
          {Object.entries(data.securityArchitecture).map(([key, on]) =>
            on ? (
              <Badge key={key} variant="outline" className="text-[10px] capitalize">
                {key}
              </Badge>
            ) : null
          )}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="font-medium">{value ?? "—"}</p>
    </div>
  )
}

function MetricGrid({ items }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border bg-muted/10 px-3 py-2">
          <p className="text-[10px] text-muted-foreground">{item.label}</p>
          <p className="text-sm font-medium capitalize">{item.value}</p>
        </div>
      ))}
    </div>
  )
}

function TicketList({ tickets }) {
  if (!tickets.length) {
    return <p className="text-sm text-muted-foreground">No support tickets on file.</p>
  }
  return (
    <ul className="space-y-2">
      {tickets.map((ticket, i) => (
        <li
          key={i}
          className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-sm"
        >
          {ticket}
        </li>
      ))}
    </ul>
  )
}

function FeatureBars({ features }) {
  const entries = Object.entries(features ?? {})
  if (!entries.length) {
    return <p className="text-sm text-muted-foreground">No adoption data.</p>
  }
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1)

  return (
    <div className="space-y-2">
      {entries.map(([key, value]) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
            <span className="tabular-nums text-muted-foreground">{value}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary/70"
              style={{ width: `${((Number(value) || 0) / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function EnrichmentSignals({ signals }) {
  const rows = [
    signals.fundingStage && { label: "Funding", value: String(signals.fundingStage) },
    signals.totalFundingUsd && {
      label: "Total funding",
      value: `$${Number(signals.totalFundingUsd).toLocaleString()}`,
    },
    signals.employeeCount != null && {
      label: "Employees",
      value: String(signals.employeeCount),
    },
    signals.securityHiringCount != null && {
      label: "Security hiring",
      value: String(signals.securityHiringCount),
    },
  ].filter(Boolean)

  return (
    <div className="space-y-3">
      {rows.length > 0 && <MetricGrid items={rows} />}
      {signals.recentNews?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Recent news</p>
          <ul className="space-y-1.5">
            {signals.recentNews.slice(0, 4).map((n, i) => (
              <li key={i} className="text-sm text-muted-foreground">
                · {n.title ?? n}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
