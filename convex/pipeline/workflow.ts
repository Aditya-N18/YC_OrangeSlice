import { v } from "convex/values";
import { workflow } from "../workflowManager";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";

/**
 * Tier 2 durable workflow — the AI Growth Engineer pipeline.
 */
export const expansionWorkflow = workflow
  .define({
    args: { customerId: v.id("customers") },
    handler: async (step, { customerId }): Promise<string> => {
      const workflowId = step.workflowId;

      const logEvidence = async (args: {
        substep?: string;
        status: "running" | "completed" | "failed";
        message: string;
        detail?: string;
        payload?: unknown;
      }) => {
        await step.runMutation(internal.agentRuns.logStep, {
          customerId,
          workflowId,
          step: "collect_evidence",
          runtime: "Query",
          ...args,
        });
      };

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "collect_evidence",
        status: "running",
        runtime: "Workflow",
        message: "Collecting evidence from 6 internal sources…",
      });

      const evidenceSubsteps = [
        { id: "telemetry", label: "telemetrySnapshots.by_customer" },
        { id: "support", label: "supportTickets.by_customer_phase" },
        { id: "analytics", label: "featureAdoption.by_customer_phase" },
        { id: "crm", label: "customers.get + CRM fields" },
        { id: "billing", label: "contractValue + renewalDate" },
        { id: "context", label: "customerContextDocs.by_customer" },
      ] as const;

      for (const sub of evidenceSubsteps) {
        await logEvidence({
          substep: sub.id,
          status: "running",
          message: `Reading ${sub.label}…`,
          detail: `evidence.getBundle → ${sub.id}`,
        });
      }

      const evidence = await step.runQuery(internal.evidence.getBundle, {
        customerId,
      });

      await logEvidence({
        substep: "telemetry",
        status: "completed",
        message: "Telemetry before/after loaded",
        payload: {
          k8sBefore: (evidence.telemetry.before as { kubernetesClusters?: number })?.kubernetesClusters,
          k8sAfter: (evidence.telemetry.after as { kubernetesClusters?: number })?.kubernetesClusters,
          cloudBefore: (evidence.telemetry.before as { cloudProviders?: string[] })?.cloudProviders,
          cloudAfter: (evidence.telemetry.after as { cloudProviders?: string[] })?.cloudProviders,
        },
      });

      await logEvidence({
        substep: "support",
        status: "completed",
        message: "Support tickets loaded",
        payload: {
          before: evidence.support.before?.length ?? 0,
          after: evidence.support.after?.length ?? 0,
          sample: evidence.support.after?.slice(0, 2),
        },
      });

      await logEvidence({
        substep: "analytics",
        status: "completed",
        message: "Feature adoption metrics loaded",
        payload: evidence.analytics.after ?? evidence.analytics.before,
      });

      await logEvidence({
        substep: "crm",
        status: "completed",
        message: "CRM account record loaded",
        payload: evidence.crm,
      });

      await logEvidence({
        substep: "billing",
        status: "completed",
        message: "Billing context loaded",
        payload: evidence.billing,
      });

      await logEvidence({
        substep: "context",
        status: "completed",
        message: evidence.contextDoc
          ? `Account brief: ${evidence.contextDoc.title}`
          : "No account brief on file",
        payload: evidence.contextDoc,
      });

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "collect_evidence",
        status: "completed",
        runtime: "Query",
        message: "Evidence bundle assembled",
        detail: `${evidence.customer.name}: 6 folders ready for reasoning`,
      });

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "enrich",
        status: "running",
        runtime: "Action",
        message: "Researching company with Orange Slice…",
      });

      const enrichment = await step.runAction(
        internal.pipeline.enrich.enrichWithOrangeSlice,
        {
          customerId,
          workflowId,
          domain: evidence.customer.domain,
          companyName: evidence.customer.name,
        },
        { retry: true }
      );

      await step.runMutation(internal.pipeline.actions.saveEnrichment, {
        customerId,
        source: enrichment.source,
        data: enrichment.data,
      });

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "enrich",
        status: "completed",
        runtime: "Action",
        message: `Enrichment complete (${enrichment.source})`,
        payload: (enrichment.data as { signals?: unknown }).signals ?? enrichment.data,
      });

      const accountBrief = evidence.contextDoc
        ? await step.runAction(internal.customerContextActions.getTextForCustomer, {
            storageId: evidence.contextDoc.storageId,
            title: evidence.contextDoc.title,
          })
        : null;

      if (accountBrief) {
        await step.runMutation(internal.agentRuns.logStep, {
          customerId,
          workflowId,
          step: "reason",
          substep: "account_brief",
          status: "completed",
          runtime: "Action",
          message: `Loaded account brief: ${evidence.contextDoc?.title}`,
          payload: { chars: accountBrief.text.length },
        });
      }

      const evidenceWithExternal = {
        ...evidence,
        external: enrichment.data,
        accountBrief: accountBrief?.text ?? null,
      };

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "reason",
        status: "running",
        runtime: "Action",
        message: accountBrief
          ? "OpenAI reasoning over evidence + account brief…"
          : "OpenAI reasoning over evidence…",
      });

      const result = await step.runAction(
        internal.pipeline.reason.runExpansionAgent,
        {
          evidence: evidenceWithExternal,
          customerId,
          workflowId,
        },
        { retry: true }
      );

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "reason",
        status: "completed",
        runtime: "Action",
        message: `Enterprise readiness score: ${result.enterpriseReadinessScore}`,
        payload: {
          score: result.enterpriseReadinessScore,
          potentialArr: result.potentialArr,
          products: result.recommendedProducts?.map((p: { product: string }) => p.product),
        },
      });

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "act",
        status: "running",
        runtime: "Mutation",
        message: "Persisting opportunity to Convex…",
      });

      const opportunityId = await step.runMutation(
        internal.pipeline.actions.createOpportunity,
        { customerId, workflowId, result }
      );

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "act",
        substep: "persist",
        status: "completed",
        runtime: "Mutation",
        message: "Opportunity record created",
        detail: String(opportunityId),
        payload: {
          score: result.enterpriseReadinessScore,
          potentialArr: result.potentialArr,
        },
      });

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "sync_crm",
        status: "running",
        runtime: "Action",
        message: "Syncing HubSpot, Attio & Slack via Orange Slice…",
      });

      const syncResult = await step.runAction(
        internal.pipeline.integrations.pushOpportunityToIntegrations,
        {
          opportunityId,
          workflowId,
          customerId: customerId as Id<"customers">,
          customerName: evidence.customer.name,
          domain: evidence.customer.domain,
          accountOwner: evidence.customer.accountOwner,
          accountOwnerEmail: evidence.customer.accountOwnerEmail,
          enterpriseReadinessScore: result.enterpriseReadinessScore,
          potentialArr: result.potentialArr,
          executiveSummary: result.executiveSummary,
          emailDraft: result.emailDraft,
          recommendedProducts: result.recommendedProducts,
        },
        { retry: true }
      );

      const hubspot = (syncResult.providers as Record<string, unknown>)?.hubspot as
        | { hubspotDealId?: string }
        | undefined;
      const attio = (syncResult.providers as Record<string, unknown>)?.attio as
        | { attioWebUrl?: string; attioDealRecordId?: string }
        | undefined;

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "sync_crm",
        status: "completed",
        runtime: "Action",
        message: syncResult.synced
          ? "CRM integrations updated"
          : "CRM sync skipped — connect integrations in Orange Slice",
        detail: [
          hubspot?.hubspotDealId ? `HubSpot deal ${hubspot.hubspotDealId}` : null,
          attio?.attioWebUrl ?? (attio?.attioDealRecordId ? `Attio ${attio.attioDealRecordId}` : null),
        ]
          .filter(Boolean)
          .join(" · "),
        payload: syncResult.providers,
      });

      const slackViaOrangeSlice = Boolean(
        (syncResult.providers as Record<string, unknown>)?.slack
      );

      if (
        !slackViaOrangeSlice &&
        result.shouldContactNow &&
        result.enterpriseReadinessScore >= 70
      ) {
        await step.runAction(internal.pipeline.actions.notifySlack, {
          customerName: evidence.customer.name,
          score: result.enterpriseReadinessScore,
          potentialArr: result.potentialArr,
          summary: result.executiveSummary.slice(0, 200),
        });
      }

      await step.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "act",
        status: "completed",
        runtime: "Mutation",
        message: "Pipeline complete — opportunity ready",
        detail: String(opportunityId),
      });

      return String(opportunityId);
    },
  });
