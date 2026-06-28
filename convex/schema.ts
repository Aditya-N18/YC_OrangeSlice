import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  customers: defineTable({
    name: v.string(),
    domain: v.string(),
    slug: v.string(),
    plan: v.string(),
    contractValue: v.number(),
    renewalDate: v.string(),
    accountOwner: v.string(),
    accountOwnerEmail: v.optional(v.string()),
    lastMeeting: v.optional(v.string()),
    productsOwned: v.array(v.string()),
    phase: v.union(v.literal("baseline"), v.literal("enterprise_shift")),
    latestScore: v.optional(v.number()),
  }).index("by_slug", ["slug"]),

  telemetrySnapshots: defineTable({
    customerId: v.id("customers"),
    label: v.union(v.literal("before"), v.literal("after")),
    timestamp: v.string(),
    data: v.any(),
  }).index("by_customer", ["customerId"]),

  supportTickets: defineTable({
    customerId: v.id("customers"),
    phase: v.union(v.literal("before"), v.literal("after")),
    tickets: v.array(v.string()),
  }).index("by_customer_phase", ["customerId", "phase"]),

  featureAdoption: defineTable({
    customerId: v.id("customers"),
    phase: v.union(v.literal("before"), v.literal("after")),
    features: v.any(),
  }).index("by_customer_phase", ["customerId", "phase"]),

  enrichments: defineTable({
    customerId: v.id("customers"),
    source: v.union(v.literal("orange_slice"), v.literal("mock")),
    data: v.any(),
    fetchedAt: v.number(),
  }).index("by_customer", ["customerId"]),

  opportunities: defineTable({
    customerId: v.id("customers"),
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
    status: v.union(v.literal("new"), v.literal("actioned")),
    workflowId: v.optional(v.string()),
    integrationSync: v.optional(v.any()),
    emailSentAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_customer", ["customerId"])
    .index("by_status", ["status"]),

  agentRuns: defineTable({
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
    createdAt: v.number(),
  })
    .index("by_customer", ["customerId"])
    .index("by_workflow", ["workflowId"]),

  /** Narrative context docs stored in Convex File Storage (account briefs, playbooks). */
  customerContextDocs: defineTable({
    customerId: v.id("customers"),
    storageId: v.id("_storage"),
    title: v.string(),
    kind: v.literal("account_brief"),
    uploadedAt: v.number(),
  }).index("by_customer", ["customerId"]),
});
