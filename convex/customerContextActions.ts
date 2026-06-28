"use node";

import { internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { PORTFOLIO_ACCOUNTS } from "./mock/portfolio";
import { buildAccountBrief } from "./mock/buildAccountBrief";

export const getTextForCustomer = internalAction({
  args: {
    storageId: v.id("_storage"),
    title: v.string(),
  },
  handler: async (ctx, { storageId, title }) => {
    const blob = await ctx.storage.get(storageId);
    if (!blob) return null;

    const text = await blob.text();
    return { title, text };
  },
});

/** Upload account briefs for every portfolio customer into Convex File Storage. */
export const seedAllAccountBriefs = internalAction({
  args: {
    jobs: v.array(
      v.object({
        customerId: v.id("customers"),
        slug: v.string(),
      })
    ),
  },
  handler: async (ctx, { jobs }) => {
    let uploaded = 0;

    for (const job of jobs) {
      const account = PORTFOLIO_ACCOUNTS.find((a) => a.slug === job.slug);
      if (!account) continue;

      const markdown = buildAccountBrief(account);
      const storageId: Id<"_storage"> = await ctx.storage.store(
        new Blob([markdown], { type: "text/markdown" })
      );

      await ctx.runMutation(internal.customerContext.linkBrief, {
        customerId: job.customerId,
        storageId,
        title: `${account.name} Account Brief`,
      });

      uploaded += 1;
    }

    return { uploaded };
  },
});
