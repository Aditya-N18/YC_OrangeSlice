import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, MessageSquare, Users } from "lucide-react"

export function IntegrationSyncPanel({ integrationSync }) {
  if (!integrationSync) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          CRM sync runs after opportunity creation via{" "}
          <code className="text-xs">pushOpportunityToIntegrations</code>
        </CardContent>
      </Card>
    )
  }

  const { providers = {}, warnings = [], syncedAt } = integrationSync
  const hubspot = providers.hubspot
  const attio = providers.attio
  const slack = providers.slack

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Integration Sync</CardTitle>
        <p className="text-sm text-muted-foreground">
          Orange Slice OAuth → HubSpot, Attio, Slack · executed in workflow step{" "}
          <code className="text-xs">sync_crm</code>
          {syncedAt && (
            <span className="ml-1">
              · {new Date(syncedAt).toLocaleString()}
            </span>
          )}
        </p>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3">
        <IntegrationTile
          name="HubSpot"
          icon={Users}
          active={Boolean(hubspot?.hubspotDealId)}
          lines={[
            hubspot?.hubspotDealId && `Deal ${hubspot.hubspotDealId}`,
            hubspot?.hubspotCompanyId && `Company ${hubspot.hubspotCompanyId}`,
            hubspot?.dealName,
          ].filter(Boolean)}
        />
        <IntegrationTile
          name="Attio"
          icon={ExternalLink}
          active={Boolean(attio?.attioDealRecordId || attio?.attioCompanyRecordId)}
          href={attio?.attioWebUrl}
          lines={[
            attio?.attioMode === "deal" ? "Deal created" : attio?.attioMode === "company" ? "Company + task" : null,
            attio?.attioDealRecordId && `Record ${attio.attioDealRecordId.slice(0, 8)}…`,
            attio?.dealName,
          ].filter(Boolean)}
        />
        <IntegrationTile
          name="Slack"
          icon={MessageSquare}
          active={Boolean(slack?.ok)}
          lines={[
            slack?.slackChannel && `Posted to ${slack.slackChannel}`,
            slack?.slackTs && `Message ${slack.slackTs}`,
          ].filter(Boolean)}
        />
      </CardContent>
      {warnings?.length > 0 && (
        <CardContent className="pt-0">
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-400">
            {warnings.join(" · ")}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

function IntegrationTile({ name, icon: Icon, active, lines, href }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        active ? "border-emerald-500/30 bg-emerald-500/5" : "border-border/50 bg-muted/10 opacity-60"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" />
          <span className="font-medium text-sm">{name}</span>
        </div>
        <Badge variant={active ? "default" : "outline"} className="text-[10px]">
          {active ? "Synced" : "Skipped"}
        </Badge>
      </div>
      <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
        {href && active && (
          <li>
            <a href={href} target="_blank" rel="noreferrer" className="text-primary hover:underline">
              Open in Attio →
            </a>
          </li>
        )}
        {lines.length ? (
          lines.map((line) => <li key={line}>{line}</li>)
        ) : (
          !href && <li>Not connected or not synced</li>
        )}
      </ul>
    </div>
  )
}
