import { mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { start, type WorkflowId } from "@convex-dev/workflow";
import { v } from "convex/values";
import { CANVA_AFTER } from "./mock/canva";
import type { Id } from "./_generated/dataModel";

/**
 * Demo trigger — simulates Canva's enterprise infrastructure shift,
 * then kicks off the durable expansion workflow.
 */
export const simulateEnterpriseShift = mutation({
  args: { slug: v.optional(v.string()) },
  handler: async (
    ctx,
    { slug = "canva" }
  ): Promise<{ workflowId: WorkflowId; customerId: Id<"customers"> }> => {
    const customer = await ctx.db
      .query("customers")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!customer) {
      throw new Error(
        `Customer "${slug}" not found. Run seed first: customers.runSeed`
      );
    }

    const existingAfter = await ctx.db
      .query("telemetrySnapshots")
      .withIndex("by_customer", (q) => q.eq("customerId", customer._id))
      .collect();

    const hasAfter = existingAfter.some((s) => s.label === "after");

    if (!hasAfter) {
      await ctx.db.insert("telemetrySnapshots", {
        customerId: customer._id,
        label: "after",
        timestamp: CANVA_AFTER.telemetry.timestamp,
        data: CANVA_AFTER.telemetry,
      });

      await ctx.db.insert("supportTickets", {
        customerId: customer._id,
        phase: "after",
        tickets: CANVA_AFTER.support.tickets,
      });

      await ctx.db.insert("featureAdoption", {
        customerId: customer._id,
        phase: "after",
        features: CANVA_AFTER.features,
      });
    }

    await ctx.db.patch(customer._id, { phase: "enterprise_shift" });

    const workflowId = await start(
      ctx,
      internal.pipeline.workflow.expansionWorkflow,
      { customerId: customer._id }
    );

    return { workflowId, customerId: customer._id };
  },
});
