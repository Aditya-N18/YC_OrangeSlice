import {
  Brain,
  Database,
  Globe,
  Mail,
  Sparkles,
  Workflow,
} from "lucide-react"

/** Mirrors convex/pipeline/workflow.ts — order matters for demo UI */
export const PIPELINE_STEPS = [
  {
    id: "collect_evidence",
    label: "Collect Evidence",
    shortLabel: "Evidence",
    description: "Assemble 6 internal research folders from Convex",
    backend: "evidence.getBundle",
    runtime: "Convex query",
    icon: Database,
    sources: ["Telemetry", "CRM", "Support", "Analytics", "Billing", "Context"],
  },
  {
    id: "enrich",
    label: "External Enrichment",
    shortLabel: "Enrich",
    description: "Crunchbase, LinkedIn, web search & security hiring via Orange Slice",
    backend: "pipeline/enrich.enrichWithOrangeSlice",
    runtime: "Convex action · Orange Slice API",
    icon: Globe,
    integrations: ["Orange Slice"],
  },
  {
    id: "reason",
    label: "AI Reasoning",
    shortLabel: "Reason",
    description: "Structured expansion analysis — score, signals, products, email draft",
    backend: "pipeline/reason.runExpansionAgent",
    runtime: "Convex action · OpenAI gpt-4.1-mini",
    icon: Brain,
    integrations: ["OpenAI"],
  },
  {
    id: "act",
    label: "Create Opportunity",
    shortLabel: "Opportunity",
    description: "Persist scored opportunity + maturity signals to Convex DB",
    backend: "pipeline/actions.createOpportunity",
    runtime: "Convex mutation",
    icon: Sparkles,
  },
  {
    id: "sync_crm",
    label: "CRM & Alerts",
    shortLabel: "Sync",
    description: "Push deal, notes & outreach draft to connected integrations",
    backend: "pipeline/integrations.pushOpportunityToIntegrations",
    runtime: "Convex action · Orange Slice OAuth",
    icon: Mail,
    integrations: ["HubSpot", "Attio", "Slack", "Gmail"],
  },
]

export const WORKFLOW_META = {
  name: "expansionWorkflow",
  label: "AI Growth Engineer Pipeline",
  engine: "Convex Workflow (durable, resumable)",
  icon: Workflow,
}

/**
 * Collapse agent run log rows into one status per pipeline step.
 * Uses the latest event per step id.
 */
export function derivePipelineState(runs) {
  if (!runs?.length) {
    return PIPELINE_STEPS.map((step) => ({
      ...step,
      status: "idle",
      message: step.description,
      detail: null,
      updatedAt: null,
    }))
  }

  const latestByStep = new Map()
  for (const run of runs) {
    const prev = latestByStep.get(run.step)
    if (!prev || run.createdAt >= prev.createdAt) {
      latestByStep.set(run.step, run)
    }
  }

  const anyRunning = [...latestByStep.values()].some((r) => r.status === "running")
  let foundRunning = false

  return PIPELINE_STEPS.map((step) => {
    const run = latestByStep.get(step.id)
    if (run) {
      foundRunning = foundRunning || run.status === "running"
      return {
        ...step,
        status: run.status,
        message: run.message,
        detail: run.detail ?? null,
        updatedAt: run.createdAt,
      }
    }

    if (anyRunning && !foundRunning) {
      return {
        ...step,
        status: "pending",
        message: "Waiting for prior steps…",
        detail: null,
        updatedAt: null,
      }
    }

    return {
      ...step,
      status: "idle",
      message: step.description,
      detail: null,
      updatedAt: null,
    }
  })
}

export function isPipelineLive(steps) {
  return steps.some((s) => s.status === "running" || s.status === "pending")
}

export function pipelineProgress(steps) {
  const completed = steps.filter((s) => s.status === "completed").length
  return Math.round((completed / PIPELINE_STEPS.length) * 100)
}

export function formatStepTime(ts) {
  if (!ts) return null
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}
