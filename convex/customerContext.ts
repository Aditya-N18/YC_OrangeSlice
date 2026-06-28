import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** Client upload flow: call this, PUT the file to the returned URL, then call registerUploadedDoc. */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

/** Link a file already in Convex storage to a customer (by slug). */
export const registerUploadedDoc = mutation({
  args: {
    customerSlug: v.string(),
    storageId: v.id("_storage"),
    title: v.string(),
  },
  handler: async (ctx, { customerSlug, storageId, title }) => {
    const customer = await ctx.db
      .query("customers")
      .withIndex("by_slug", (q) => q.eq("slug", customerSlug))
      .unique();
    if (!customer) throw new Error(`Customer not found: ${customerSlug}`);

    const existing = await ctx.db
      .query("customerContextDocs")
      .withIndex("by_customer", (q) => q.eq("customerId", customer._id))
      .collect();
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    const docId = await ctx.db.insert("customerContextDocs", {
      customerId: customer._id,
      storageId,
      title,
      kind: "account_brief",
      uploadedAt: Date.now(),
    });

    return { docId, customerId: customer._id };
  },
});

export const getForCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, { customerId }) => {
    const doc = await ctx.db
      .query("customerContextDocs")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .first();
    if (!doc) return null;

    const url = await ctx.storage.getUrl(doc.storageId);
    return { ...doc, url };
  },
});

export const linkBrief = internalMutation({
  args: {
    customerId: v.id("customers"),
    storageId: v.id("_storage"),
    title: v.string(),
  },
  handler: async (ctx, { customerId, storageId, title }) => {
    const existing = await ctx.db
      .query("customerContextDocs")
      .withIndex("by_customer", (q) => q.eq("customerId", customerId))
      .collect();
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    await ctx.db.insert("customerContextDocs", {
      customerId,
      storageId,
      title,
      kind: "account_brief",
      uploadedAt: Date.now(),
    });
  },
});
