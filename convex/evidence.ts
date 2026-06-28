import { internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

export const getForCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const customer = await ctx.db.get(customerId);
    if (!customer) return null;

    const telemetry = await ctx.db
      .query("telemetrySnapshots")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();

    const support = await ctx.db
      .query("supportTickets")
      .withIndex("by_customer_phase", (q) => q.eq("customerId", customerId))
      .collect();

    const features = await ctx.db
      .query("featureAdoption")
      .withIndex("by_customer_phase", (q) => q.eq("customerId", customerId))
      .collect();

    const enrichment = await ctx.db
      .query("enrichments")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .order("desc")
      .first();

    return {
      customer,
      telemetry,
      support,
      features,
      enrichment,
    };
  },
});

/** Gathers all 6 "evidence folders" for the AI reasoning agent */
export const getBundle = internalQuery({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const customer = await ctx.db.get(customerId);
    if (!customer) throw new Error("Customer not found");

    const telemetry = await ctx.db
      .query("telemetrySnapshots")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();

    const beforeTelemetry =
      telemetry.find((t) => t.label === "before")?.data ?? null;
    const afterTelemetry =
      telemetry.find((t) => t.label === "after")?.data ??
      telemetry.find((t) => t.label === "before")?.data ??
      null;

    const supportBefore = await ctx.db
      .query("supportTickets")
      .withIndex("by_customer_phase", (q) =>
        q.eq("customerId", customerId).eq("phase", "before")
      )
      .unique();

    const supportAfter = await ctx.db
      .query("supportTickets")
      .withIndex("by_customer_phase", (q) =>
        q.eq("customerId", customerId).eq("phase", "after")
      )
      .unique();

    const featuresBefore = await ctx.db
      .query("featureAdoption")
      .withIndex("by_customer_phase", (q) =>
        q.eq("customerId", customerId).eq("phase", "before")
      )
      .unique();

    const featuresAfter = await ctx.db
      .query("featureAdoption")
      .withIndex("by_customer_phase", (q) =>
        q.eq("customerId", customerId).eq("phase", "after")
      )
      .unique();

    const enrichment = await ctx.db
      .query("enrichments")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .order("desc")
      .first();

    const contextDoc = await ctx.db
      .query("customerContextDocs")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .first();

    return {
      customer: {
        name: customer.name,
        domain: customer.domain,
        plan: customer.plan,
        contractValue: customer.contractValue,
        renewalDate: customer.renewalDate,
        accountOwner: customer.accountOwner,
        accountOwnerEmail: customer.accountOwnerEmail,
        lastMeeting: customer.lastMeeting,
        productsOwned: customer.productsOwned,
        phase: customer.phase,
      },
      telemetry: { before: beforeTelemetry, after: afterTelemetry },
      crm: {
        plan: customer.plan,
        contractValue: customer.contractValue,
        renewalDate: customer.renewalDate,
        accountOwner: customer.accountOwner,
        accountOwnerEmail: customer.accountOwnerEmail,
        lastMeeting: customer.lastMeeting,
        productsOwned: customer.productsOwned,
        annualARR: customer.contractValue,
        renewalDays: daysUntil(customer.renewalDate),
      },
      support: {
        before: supportBefore?.tickets ?? [],
        after: supportAfter?.tickets ?? supportBefore?.tickets ?? [],
      },
      analytics: {
        before: featuresBefore?.features ?? {},
        after: featuresAfter?.features ?? featuresBefore?.features ?? {},
      },
      billing: {
        plan: customer.plan,
        annualARR: customer.contractValue,
        renewal: `${daysUntil(customer.renewalDate)} days`,
      },
      external: enrichment?.data ?? null,
      contextDoc: contextDoc
        ? { storageId: contextDoc.storageId, title: contextDoc.title }
        : null,
    };
  },
});

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
}
