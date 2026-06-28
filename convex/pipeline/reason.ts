"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import OpenAI from "openai";
import { internal } from "../_generated/api";

const expansionSchema = {
  name: "expansion_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      enterpriseReadinessScore: { type: "number" },
      potentialArr: { type: "number" },
      shouldContactNow: { type: "boolean" },
      executiveSummary: { type: "string" },
      maturitySignals: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            evidence: { type: "array", items: { type: "string" } },
            conclusion: { type: "string" },
          },
          required: ["id", "title", "evidence", "conclusion"],
          additionalProperties: false,
        },
      },
      recommendedProducts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            product: { type: "string" },
            why: { type: "string" },
            confidence: { type: "number" },
            estimatedArr: { type: "number" },
          },
          required: ["product", "why", "confidence", "estimatedArr"],
          additionalProperties: false,
        },
      },
      emailDraft: { type: "string" },
    },
    required: [
      "enterpriseReadinessScore",
      "potentialArr",
      "shouldContactNow",
      "executiveSummary",
      "maturitySignals",
      "recommendedProducts",
      "emailDraft",
    ],
    additionalProperties: false,
  },
};

/**
 * OpenAI reasoning agent — reads all evidence folders and produces
 * enterprise maturity signals + product recommendations.
 */
export const runExpansionAgent = internalAction({
  args: {
    evidence: v.any(),
    customerId: v.optional(v.id("customers")),
    workflowId: v.optional(v.string()),
  },
  handler: async (ctx, { evidence, customerId, workflowId }) => {
    const log = async (
      substep: string,
      status: "running" | "completed" | "failed",
      message: string,
      extra?: { payload?: unknown; detail?: string }
    ) => {
      if (!workflowId || !customerId) return;
      await ctx.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "reason",
        substep,
        status,
        message,
        runtime: "Action",
        ...extra,
      });
    };

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      await log("openai", "completed", "No API key — using mock reasoning");
      return buildMockReasoning(evidence);
    }

    const client = new OpenAI({ apiKey });

    const external = evidence.external as Record<string, unknown> | undefined;
    const externalSignals = external?.signals ?? external;

    const systemPrompt = `You are a junior Enterprise Account Executive at a cybersecurity SaaS company.
You receive evidence from 6 sources: product telemetry, CRM, support tickets, product analytics, billing, and external company research (Orange Slice).

Orange Slice external research is under evidence.external. Prefer evidence.external.signals — a distilled summary with funding stage, funding amounts, employee count, security hiring count, security team sample, and company-specific news. Ignore generic web results that do not mention the customer.

If evidence.accountBrief is present, it is a narrative account brief from Convex File Storage (relationship history, stakeholders, expansion strategy). Use it to inform tone and prioritization, but always ground conclusions in the structured evidence fields (telemetry, support, CRM).

Your job:
1. Derive enterprise maturity signals from ALL evidence (multi-cloud, K8s adoption, identity maturity, asset expansion, security architecture complexity, governance maturity, buying intent from support tickets, business growth from Orange Slice: funding, headcount, security hiring, recent news).
2. Score enterprise readiness 0-100.
3. Recommend specific cybersecurity products to upsell (Cloud Security Suite, Identity Security, Container Security, Compliance & Audit, Enterprise Platform).
4. Estimate incremental ARR opportunity.
5. Draft a concise, personalized outreach email to the account owner.

Be specific — cite actual evidence values from telemetry AND Orange Slice signals. If before/after telemetry differs, highlight the delta. Use external funding/hiring/news only when it clearly refers to this customer.`;

    const accountBrief = evidence.accountBrief as string | null | undefined;

    const userPrompt = `Analyze this customer evidence bundle and return structured JSON.

Customer: ${JSON.stringify(evidence.customer ?? {})}

${accountBrief ? `Account brief (from Convex File Storage):\n${accountBrief}\n\n` : ""}Orange Slice signals (primary external input):
${JSON.stringify(externalSignals, null, 2)}

Full evidence bundle:
${JSON.stringify(evidence, null, 2)}`;

    try {
      await log("openai", "running", "streamText — gpt-4.1-mini structured JSON", {
        detail: "pipeline/reason.runExpansionAgent",
      });

      const response = await client.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: expansionSchema,
        },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) throw new Error("Empty OpenAI response");
      const parsed = JSON.parse(content);
      await log("openai", "completed", "Structured expansion analysis received", {
        payload: {
          score: parsed.enterpriseReadinessScore,
          potentialArr: parsed.potentialArr,
        },
      });
      return parsed;
    } catch (error) {
      console.error("OpenAI reasoning failed, using mock:", error);
      await log("openai", "failed", "OpenAI call failed — falling back to mock");
      return buildMockReasoning(evidence);
    }
  },
});

function buildExternalGrowthEvidence(external: unknown): string[] {
  const ext = external as Record<string, unknown> | undefined;
  const signals = (ext?.signals ?? ext) as Record<string, unknown> | undefined;
  if (!signals) return ["Series D funding", "Security hiring activity"];

  const items: string[] = [];
  const stage = signals.fundingStage;
  const totalFunding = signals.totalFundingUsd;
  const securityHiring = signals.securityHiringCount;
  const news = signals.recentNews as Array<{ title?: string }> | undefined;

  if (stage) items.push(`Funding stage: ${String(stage)}`);
  if (totalFunding) items.push(`Total funding: $${String(totalFunding)}`);
  if (typeof securityHiring === "number" && securityHiring > 0) {
    items.push(`${securityHiring} security-related roles identified`);
  }
  if (news?.[0]?.title) items.push(news[0].title);

  return items.length > 0 ? items : ["External growth signals from Orange Slice"];
}

function buildMockReasoning(evidence: Record<string, unknown>) {
  const telemetry = evidence.telemetry as {
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
  };
  const before = telemetry?.before ?? {};
  const after = telemetry?.after ?? {};
  const beforeAssets = (before.assetInventory as Record<string, number>) ?? {};
  const afterAssets = (after.assetInventory as Record<string, number>) ?? {};
  const beforeK8s = (before.kubernetesClusters as number) ?? 0;
  const afterK8s = (after.kubernetesClusters as number) ?? beforeK8s;

  const customer = evidence.customer as { name?: string; accountOwner?: string };

  return {
    enterpriseReadinessScore: 94,
    potentialArr: 120000,
    shouldContactNow: true,
    executiveSummary: `${customer.name ?? "This customer"} has undergone a dramatic enterprise infrastructure shift — multi-cloud adoption, ${afterK8s} Kubernetes clusters (up from ${beforeK8s}), identity provider expansion, and support tickets explicitly requesting SAML, SCIM, and audit exports. Combined with external signals of funding and security hiring, this account is ready for an Enterprise platform conversation before renewal.`,
    maturitySignals: [
      {
        id: "multi_cloud",
        title: "Cloud Infrastructure Complexity",
        evidence: [
          `Cloud: ${JSON.stringify(before.cloudProviders)} → ${JSON.stringify(after.cloudProviders)}`,
        ],
        conclusion: "Customer has become multi-cloud — needs unified cloud security.",
      },
      {
        id: "kubernetes",
        title: "Kubernetes / Container Adoption",
        evidence: [`${beforeK8s} clusters → ${afterK8s} clusters`],
        conclusion: "Cloud-native infrastructure is scaling rapidly.",
      },
      {
        id: "identity",
        title: "Identity Infrastructure Maturity",
        evidence: [
          `Identity: ${JSON.stringify(before.identityProviders)} → ${JSON.stringify(after.identityProviders)}`,
        ],
        conclusion: "Identity has become a major security surface.",
      },
      {
        id: "assets",
        title: "Enterprise Asset Expansion",
        evidence: [
          `Assets grew from ~${Object.values(beforeAssets).reduce((a, b) => a + b, 0)} to ~${Object.values(afterAssets).reduce((a, b) => a + b, 0)}`,
        ],
        conclusion: "Organization scale requires enterprise licensing.",
      },
      {
        id: "buying_intent",
        title: "Enterprise Buying Intent",
        evidence: ((evidence.support as { after?: string[] })?.after ?? []).slice(0, 4),
        conclusion: "Customer is actively requesting enterprise capabilities.",
      },
      {
        id: "business_growth",
        title: "Business Growth & Organizational Change",
        evidence: buildExternalGrowthEvidence(evidence.external),
        conclusion: "Company is maturing and investing in security leadership.",
      },
    ],
    recommendedProducts: [
      {
        product: "Cloud Security Suite",
        why: "Multi-cloud + 84 K8s clusters require unified CSPM and container runtime protection.",
        confidence: 0.95,
        estimatedArr: 45000,
      },
      {
        product: "Identity Security Platform",
        why: "Okta + Azure AD adoption + SAML/SCIM support tickets signal identity expansion.",
        confidence: 0.92,
        estimatedArr: 35000,
      },
      {
        product: "Compliance & Audit Module",
        why: "Audit log exports and compliance report requests indicate governance maturity.",
        confidence: 0.88,
        estimatedArr: 40000,
      },
    ],
    emailDraft: `Hi ${customer.accountOwner ?? "there"},

I noticed ${customer.name ?? "your team"} has significantly expanded its security footprint — multi-cloud infrastructure, enterprise identity providers, and growing container workloads.

Your team recently reached out about SAML, SCIM, and audit log exports — exactly the capabilities our Enterprise platform is built for.

Given your infrastructure scale and upcoming renewal, I'd love to walk you through how our Cloud Security Suite and Identity Platform can unify coverage across your environment.

Would you have 30 minutes this week?

Best,
SignalFlow AI Growth Engineer`,
  };
}
