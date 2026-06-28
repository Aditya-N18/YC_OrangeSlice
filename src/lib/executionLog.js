import { PIPELINE_STEPS } from "./pipeline"

const SUBSTEP_LABELS = {
  telemetry: "telemetrySnapshots.by_customer",
  support: "supportTickets.by_customer_phase",
  analytics: "featureAdoption.by_customer_phase",
  crm: "customers.get — CRM fields",
  billing: "contractValue + renewalDate",
  context: "customerContextDocs.by_customer",
  crunchbase: "crunchbaseSearch — company profile",
  web_search: "webSearch — funding & news",
  linkedin: "companyLinkedinEnrich",
  security_hiring: "companyGetEmployeesFromLinkedin",
  signals: "buildExternalSignals",
  mock_fallback: "mock enrichment data",
  openai: "OpenAI gpt-4.1-mini — structured JSON",
  account_brief: "customerContextActions.getTextForCustomer",
  persist: "pipeline/actions.createOpportunity",
  hubspot: "integrations.hubspot — deal + note",
  attio: "integrations.attio — deal + note",
  slack: "integrations.slack.chatPostMessage",
}

export function substepLabel(id) {
  return SUBSTEP_LABELS[id] ?? id.replace(/_/g, " ")
}

function latestByKey(runs, keyFn) {
  const map = new Map()
  for (const run of runs) {
    const key = keyFn(run)
    const prev = map.get(key)
    if (!prev || run.createdAt >= prev.createdAt) map.set(key, run)
  }
  return map
}

function deriveStepStatus(stepRun, substeps) {
  if (stepRun?.status === "running") return "running"
  if (stepRun?.status === "failed") return "failed"
  if (substeps.some((s) => s.status === "running")) return "running"
  if (substeps.some((s) => s.status === "failed")) return "failed"
  if (stepRun?.status === "completed" || substeps.every((s) => s.status === "completed")) {
    return substeps.length ? (substeps.every((s) => s.status === "completed") ? "completed" : "running") : stepRun?.status ?? "idle"
  }
  if (substeps.some((s) => s.status === "completed")) return "running"
  return stepRun?.status ?? "idle"
}

/**
 * Group raw agentRuns into pipeline steps with nested substeps for the execution log UI.
 */
export function groupRunsForExecutionLog(runs) {
  if (!runs?.length) {
    return PIPELINE_STEPS.map((step) => ({
      ...step,
      status: "idle",
      message: step.description,
      detail: null,
      substeps: [],
      updatedAt: null,
    }))
  }

  const latestWorkflowId = [...runs].reverse().find((r) => r.workflowId)?.workflowId
  const filtered = latestWorkflowId
    ? runs.filter((r) => r.workflowId === latestWorkflowId)
    : runs

  return PIPELINE_STEPS.map((step) => {
    const stepRuns = filtered.filter((r) => r.step === step.id)
    const stepLevelRuns = stepRuns.filter((r) => !r.substep)
    const latestStep = stepLevelRuns[stepLevelRuns.length - 1]

    const substepMap = latestByKey(
      stepRuns.filter((r) => r.substep),
      (r) => r.substep
    )

    const substeps = [...substepMap.entries()].map(([id, run]) => ({
      id,
      label: substepLabel(id),
      backend: step.backend,
      status: run.status,
      message: run.message,
      detail: run.detail,
      runtime: run.runtime,
      payload: run.payload,
      updatedAt: run.createdAt,
    }))

    substeps.sort((a, b) => (a.updatedAt ?? 0) - (b.updatedAt ?? 0))

    const status = deriveStepStatus(latestStep, substeps)

    return {
      ...step,
      status,
      message: latestStep?.message ?? step.description,
      detail: latestStep?.detail ?? null,
      runtime: latestStep?.runtime,
      substeps,
      updatedAt: latestStep?.updatedAt ?? substeps[substeps.length - 1]?.updatedAt,
    }
  })
}

export function getActiveAccordionSteps(steps) {
  const open = steps
    .filter((s) => s.status === "running" || s.substeps.some((sub) => sub.status === "running"))
    .map((s) => s.id)
  if (open.length) return open
  const lastCompleted = [...steps].reverse().find((s) => s.status === "completed")
  return lastCompleted ? [lastCompleted.id] : [steps[0]?.id].filter(Boolean)
}

export function isExecutionLive(steps) {
  return steps.some(
    (s) =>
      s.status === "running" ||
      s.status === "pending" ||
      s.substeps.some((sub) => sub.status === "running")
  )
}
