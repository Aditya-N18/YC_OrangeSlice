import { internalMutation, internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

const logArgs = {
  customerId: v.id("customers"),
  workflowId: v.optional(v.string()),
  step: v.string(),
  substep: v.optional(v.string()),
  runtime: v.optional(v.string()),
  status: v.union(
    v.literal("running"),
    v.literal("completed"),
    v.literal("failed")
  ),
  message: v.string(),
  detail: v.optional(v.string()),
  payload: v.optional(v.any()),
};

export const logStep = internalMutation({
  args: logArgs,
  handler: async (ctx, args) => {
    await ctx.db.insert("agentRuns", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const listByCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const runs = await ctx.db
      .query("agentRuns")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();
    return runs.sort((a, b) => a.createdAt - b.createdAt);
  },
});

/** Live platform feed — recent workflow steps across all accounts */
export const listRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 30 }) => {
    const runs = await ctx.db.query("agentRuns").collect();
    runs.sort((a, b) => b.createdAt - a.createdAt);
    const slice = runs.slice(0, limit ?? 30);
    return Promise.all(
      slice.map(async (run) => ({
        ...run,
        customer: await ctx.db.get(run.customerId),
      }))
    );
  },
});

export const listByWorkflow = internalQuery({
  args: { workflowId: v.string() },
  handler: async (ctx, { workflowId }) => {
    return await ctx.db
      .query("agentRuns")
      .withIndex("by_workflow", (q) => q.eq("workflowId", workflowId))
      .collect();
  },
});
