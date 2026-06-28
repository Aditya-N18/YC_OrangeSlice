import { useParams, Link } from "react-router-dom"
import { useMutation, useQuery, useAction } from "convex/react"
import { api } from "../../convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PipelineFlow } from "@/components/PipelineFlow"
import { EvidenceGrid } from "@/components/EvidenceGrid"
import { IntegrationSyncPanel } from "@/components/IntegrationSyncPanel"
import { OpportunityOutputPanel } from "@/components/OpportunityOutputPanel"
import { OutreachDraftPanel } from "@/components/OutreachDraftPanel"
import { isPipelineLive, derivePipelineState } from "@/lib/pipeline"
import { ArrowLeft, Play } from "lucide-react"
import { useState } from "react"

export function CustomerDetail() {
  const { slug } = useParams()
  const customer = useQuery(api.customers.getBySlug, { slug })
  const opportunity = useQuery(
    api.opportunities.getByCustomer,
    customer ? { customerId: customer._id } : "skip"
  )
  const evidence = useQuery(
    api.evidence.getForCustomer,
    customer ? { customerId: customer._id } : "skip"
  )
  const agentRuns = useQuery(
    api.agentRuns.listByCustomer,
    customer ? { customerId: customer._id } : "skip"
  )
  const simulate = useMutation(api.simulate.simulateEnterpriseShift)
  const markActioned = useMutation(api.opportunities.markActioned)
  const sendOutreachEmail = useAction(api.pipeline.email.sendOutreachEmail)

  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState(null)
  const [sendSuccess, setSendSuccess] = useState(false)

  const pipelineLive = isPipelineLive(derivePipelineState(agentRuns))

  const handleSimulate = async () => {
    setBusy(true)
    try {
      await simulate({ slug })
    } finally {
      setBusy(false)
    }
  }

  const handleCopyEmail = async () => {
    if (!opportunity?.emailDraft) return
    await navigator.clipboard.writeText(opportunity.emailDraft)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSendEmail = async () => {
    if (!opportunity?.emailDraft) return
    setSending(true)
    setSendError(null)
    setSendSuccess(false)
    try {
      await sendOutreachEmail({ opportunityId: opportunity._id })
      setSendSuccess(true)
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Failed to send email")
    } finally {
      setSending(false)
    }
  }

  const recipientEmail = customer?.accountOwnerEmail ?? "adityanagpal131@gmail.com"

  if (customer === undefined) {
    return <div className="text-muted-foreground">Loading…</div>
  }

  if (!customer) {
    return (
      <div>
        <p>Customer not found.</p>
        <Link to="/" className="text-primary text-sm">
          ← Back to inbox
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/"
            className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Command center
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{customer.name}</h1>
            <Badge variant="outline">{customer.plan}</Badge>
            {customer.phase === "enterprise_shift" && (
              <Badge variant="warning">Enterprise shift</Badge>
            )}
            {pipelineLive && <Badge variant="warning">Pipeline live</Badge>}
          </div>
          <p className="mt-1 text-muted-foreground">
            {customer.domain} · Owner: {customer.accountOwner} · $
            {customer.contractValue.toLocaleString()} ARR
          </p>
        </div>
        <Button onClick={handleSimulate} disabled={busy}>
          <Play className="h-4 w-4" />
          {busy ? "Running pipeline…" : "Run AI Growth Engineer"}
        </Button>
      </div>

      <PipelineFlow runs={agentRuns} customerName={customer.name} />

      {opportunity && (
        <OpportunityOutputPanel opportunity={opportunity} customerName={customer.name} />
      )}

      <EvidenceGrid evidence={evidence} />

      {opportunity && (
        <>
          <IntegrationSyncPanel integrationSync={opportunity.integrationSync} />
          <OutreachDraftPanel
            opportunity={opportunity}
            customerName={customer.name}
            recipientEmail={recipientEmail}
            onCopyEmail={handleCopyEmail}
            onSendEmail={handleSendEmail}
            onMarkActioned={() => markActioned({ opportunityId: opportunity._id })}
            copied={copied}
            sending={sending}
            sendError={sendError}
            sendSuccess={sendSuccess}
          />
        </>
      )}
    </div>
  )
}
