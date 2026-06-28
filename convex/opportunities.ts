import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const opps = await ctx.db.query("opportunities").collect();
    const enriched = await Promise.all(
      opps.map(async (opp) => {
        const customer = await ctx.db.get(opp.customerId);
        return { ...opp, customer };
      })
    );
    return enriched.sort(
      (a, b) =>
        b.enterpriseReadinessScore - a.enterpriseReadinessScore ||
        b.createdAt - a.createdAt
    );
  },
});

export const getByCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const opps = await ctx.db
      .query("opportunities")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();
    return opps.sort((a, b) => b.createdAt - a.createdAt)[0] ?? null;
  },
});

export const getLatestForCustomer = internalQuery({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const opps = await ctx.db
      .query("opportunities")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();
    return opps.sort((a, b) => b.createdAt - a.createdAt)[0] ?? null;
  },
});

export const markActioned = mutation({
  args: { opportunityId: v.id("opportunities") },
  handler: async (ctx, { opportunityId }) => {
    await ctx.db.patch(opportunityId, { status: "actioned" });
  },
});

export const getSendPayload = internalQuery({
  args: { opportunityId: v.id("opportunities") },
  handler: async (
    ctx,
    { opportunityId }
  ): Promise<{
    customerName: string;
    recipientEmail: string;
    emailDraft: string;
    subject: string;
  } | null> => {
    const opportunity = await ctx.db.get(opportunityId);
    if (!opportunity) return null;

    const customer = await ctx.db.get(opportunity.customerId);
    if (!customer) return null;

    const recipientEmail = customer.accountOwnerEmail ?? "adityanagpal131@gmail.com";

    return {
      customerName: customer.name,
      recipientEmail,
      emailDraft: opportunity.emailDraft,
      subject: `Enterprise security expansion — ${customer.name}`,
    };
  },
});

export const markEmailSent = internalMutation({
  args: { opportunityId: v.id("opportunities") },
  handler: async (ctx, { opportunityId }) => {
    await ctx.db.patch(opportunityId, {
      emailSentAt: Date.now(),
      status: "actioned",
    });
  },
});
