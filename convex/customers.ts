import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const customers = await ctx.db.query("customers").collect();
    return customers.sort((a, b) => {
      const scoreA = a.latestScore ?? -1;
      const scoreB = b.latestScore ?? -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.contractValue - a.contractValue;
    });
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    return await ctx.db
      .query("customers")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
  },
});

export const getById = query({
  args: { id: v.id("customers") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

/** Public entry point — seeds demo data from the dashboard */
export const runSeed = mutation({
  args: {},
  handler: async (ctx) => {
    await ctx.runMutation(internal.seed.seedDemo, {});
    return { ok: true };
  },
});
