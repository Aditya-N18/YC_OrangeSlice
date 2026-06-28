import { internalMutation, internalAction } from "../_generated/server";
import { v } from "convex/values";

export const saveEnrichment = internalMutation({
  args: {
    customerId: v.id("customers"),
    source: v.union(v.literal("orange_slice"), v.literal("mock")),
    data: v.any(),
  },
  handler: async (ctx, { customerId, source, data }) => {
    await ctx.db.insert("enrichments", {
      customerId,
      source,
      data,
      fetchedAt: Date.now(),
    });
  },
});

export const createOpportunity = internalMutation({
  args: {
    customerId: v.id("customers"),
    workflowId: v.optional(v.string()),
    result: v.object({
      enterpriseReadinessScore: v.number(),
      potentialArr: v.number(),
      shouldContactNow: v.boolean(),
      executiveSummary: v.string(),
      maturitySignals: v.array(
        v.object({
          id: v.string(),
          title: v.string(),
          evidence: v.array(v.string()),
          conclusion: v.string(),
        })
      ),
      recommendedProducts: v.array(
        v.object({
          product: v.string(),
          why: v.string(),
          confidence: v.number(),
          estimatedArr: v.number(),
        })
      ),
      emailDraft: v.string(),
    }),
  },
  handler: async (ctx, { customerId, workflowId, result }) => {
    await ctx.db.patch(customerId, {
      latestScore: result.enterpriseReadinessScore,
    });

    return await ctx.db.insert("opportunities", {
      customerId,
      enterpriseReadinessScore: result.enterpriseReadinessScore,
      potentialArr: result.potentialArr,
      shouldContactNow: result.shouldContactNow,
      executiveSummary: result.executiveSummary,
      maturitySignals: result.maturitySignals,
      recommendedProducts: result.recommendedProducts,
      emailDraft: result.emailDraft,
      status: "new",
      workflowId,
      createdAt: Date.now(),
    });
  },
});

export const markOpportunityActioned = internalMutation({
  args: { opportunityId: v.id("opportunities") },
  handler: async (ctx, { opportunityId }) => {
    await ctx.db.patch(opportunityId, { status: "actioned" });
  },
});

export const saveIntegrationSync = internalMutation({
  args: {
    opportunityId: v.id("opportunities"),
    integrationSync: v.any(),
  },
  handler: async (ctx, { opportunityId, integrationSync }) => {
    await ctx.db.patch(opportunityId, { integrationSync });
  },
});

/** Optional Slack notification when score is high */
export const notifySlack = internalAction({
  args: {
    customerName: v.string(),
    score: v.number(),
    potentialArr: v.number(),
    summary: v.string(),
  },
  handler: async (_ctx, { customerName, score, potentialArr, summary }) => {
    const webhook = process.env.SLACK_WEBHOOK_URL;
    if (!webhook) {
      console.log("[Slack mock]", { customerName, score, potentialArr, summary });
      return { sent: false, reason: "no_webhook" };
    }

    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `🔥 *${customerName}* — Enterprise Readiness Score: *${score}*\nPotential ARR: *+$${potentialArr.toLocaleString()}*\n${summary}`,
      }),
    });

    return { sent: true };
  },
});
