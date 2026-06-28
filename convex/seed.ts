import { internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { CANVA_AFTER } from "./mock/canva";
import { PORTFOLIO_ACCOUNTS } from "./mock/portfolio";

/** Wipes and re-seeds the 20-account demo portfolio. Run from the dashboard or CLI. */
export const seedDemo = internalMutation({
  args: {},
  handler: async (ctx) => {
    const tables = [
      "agentRuns",
      "opportunities",
      "enrichments",
      "customerContextDocs",
      "featureAdoption",
      "supportTickets",
      "telemetrySnapshots",
      "customers",
    ] as const;

    for (const table of tables) {
      const rows = await ctx.db.query(table).collect();
      for (const row of rows) {
        await ctx.db.delete(row._id);
      }
    }

    let opportunityCount = 0;
    let canvaId: Id<"customers"> | null = null;
    const briefJobs: Array<{ customerId: Id<"customers">; slug: string }> = [];

    for (const account of PORTFOLIO_ACCOUNTS) {
      const customerId = await ctx.db.insert("customers", {
        name: account.name,
        domain: account.domain,
        slug: account.slug,
        plan: account.plan,
        contractValue: account.contractValue,
        renewalDate: account.renewalDate,
        accountOwner: account.accountOwner,
        accountOwnerEmail: account.accountOwnerEmail,
        lastMeeting: account.lastMeeting,
        productsOwned: account.productsOwned,
        phase: account.phase,
        latestScore: account.latestScore,
      });

      if (account.isHero) canvaId = customerId;
      briefJobs.push({ customerId, slug: account.slug });

      await ctx.db.insert("telemetrySnapshots", {
        customerId,
        label: "before",
        timestamp: String(account.telemetry.timestamp ?? "2026-06-27"),
        data: account.telemetry,
      });

      await ctx.db.insert("supportTickets", {
        customerId,
        phase: "before",
        tickets: account.support.tickets,
      });

      await ctx.db.insert("featureAdoption", {
        customerId,
        phase: "before",
        features: account.features,
      });

      if (account.opportunity) {
        const createdAt =
          Date.now() -
          (PORTFOLIO_ACCOUNTS.length - PORTFOLIO_ACCOUNTS.indexOf(account)) * 3_600_000;

        await ctx.db.insert("opportunities", {
          customerId,
          enterpriseReadinessScore: account.opportunity.enterpriseReadinessScore,
          potentialArr: account.opportunity.potentialArr,
          shouldContactNow: account.opportunity.shouldContactNow,
          executiveSummary: account.opportunity.executiveSummary,
          maturitySignals: account.opportunity.maturitySignals,
          recommendedProducts: account.opportunity.recommendedProducts,
          emailDraft: account.opportunity.emailDraft,
          status: account.opportunity.status ?? "new",
          createdAt,
        });
        opportunityCount += 1;
      }
    }

    void CANVA_AFTER;

    await ctx.scheduler.runAfter(0, internal.customerContextActions.seedAllAccountBriefs, {
      jobs: briefJobs,
    });

    return {
      canvaId,
      customerCount: PORTFOLIO_ACCOUNTS.length,
      opportunityCount,
      contextDocsQueued: briefJobs.length,
      message: `Portfolio seeded: ${PORTFOLIO_ACCOUNTS.length} accounts, ${opportunityCount} opportunities, ${briefJobs.length} account briefs queued for upload`,
    };
  },
});
