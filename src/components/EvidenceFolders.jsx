import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function JsonBlock({ data }) {
  return (
    <pre className="overflow-auto rounded-lg bg-muted/50 p-4 text-xs leading-relaxed max-h-80">
      {JSON.stringify(data, null, 2)}
    </pre>
  )
}

export function EvidenceFolders({ evidence }) {
  if (!evidence) return null

  const { customer, telemetry, support, features, enrichment } = evidence

  const beforeTelemetry = telemetry?.find((t) => t.label === "before")?.data
  const afterTelemetry = telemetry?.find((t) => t.label === "after")?.data ?? beforeTelemetry
  const supportAfter = support?.find((s) => s.phase === "after") ?? support?.find((s) => s.phase === "before")
  const featuresAfter = features?.find((f) => f.phase === "after") ?? features?.find((f) => f.phase === "before")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Evidence Folders</CardTitle>
        <p className="text-sm text-muted-foreground">
          Six sources the AI Growth Engineer reads — like a junior AE's research folders.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="telemetry">
          <TabsList className="flex flex-wrap h-auto gap-1">
            <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
            <TabsTrigger value="crm">CRM</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="external">Orange Slice</TabsTrigger>
          </TabsList>

          <TabsContent value="telemetry" className="mt-4 space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Before → After</p>
              <JsonBlock data={{ before: beforeTelemetry, after: afterTelemetry }} />
            </div>
          </TabsContent>

          <TabsContent value="crm" className="mt-4">
            <JsonBlock
              data={{
                plan: customer.plan,
                contractValue: customer.contractValue,
                renewalDate: customer.renewalDate,
                accountOwner: customer.accountOwner,
                lastMeeting: customer.lastMeeting,
                productsOwned: customer.productsOwned,
              }}
            />
          </TabsContent>

          <TabsContent value="support" className="mt-4">
            <JsonBlock data={{ tickets: supportAfter?.tickets ?? [] }} />
          </TabsContent>

          <TabsContent value="analytics" className="mt-4">
            <JsonBlock data={featuresAfter?.features ?? {}} />
          </TabsContent>

          <TabsContent value="billing" className="mt-4">
            <JsonBlock
              data={{
                plan: customer.plan,
                annualARR: customer.contractValue,
                renewalDate: customer.renewalDate,
              }}
            />
          </TabsContent>

          <TabsContent value="external" className="mt-4">
            {enrichment ? (
              <JsonBlock data={enrichment.data} />
            ) : (
              <p className="text-sm text-muted-foreground">
                No enrichment yet — run the simulation to fetch Orange Slice data.
              </p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
