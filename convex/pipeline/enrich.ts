"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import {
  companyGetEmployeesFromLinkedin,
  companyLinkedinEnrich,
  configure,
  crunchbaseSearch,
  webSearch,
  withApiKey,
} from "orangeslice";
import { CANVA_MOCK_ENRICHMENT } from "../mock/canva";
import { internal } from "../_generated/api";

type EnrichmentResult = {
  source: "orange_slice" | "mock";
  data: Record<string, unknown>;
};

type FundingRow = Record<string, unknown>;
type LinkedinCompany = Record<string, unknown> | null;
type NewsResult = { title?: string; link?: string; snippet?: string };
type SecurityEmployee = {
  lp_title?: string | null;
  lp_formatted_name?: string | null;
  lp_headline?: string | null;
};
type SecurityJobsResult = {
  employees: SecurityEmployee[];
  totalResults: number | null;
  nextPage?: number | null;
};

const EMPTY_WEB_SEARCH = {
  results: [],
  pagination: {
    currentPage: 1,
    totalPages: 0,
    totalResults: 0,
    resultsPerPage: 0,
    hasNextPage: false,
  },
};

const EMPTY_SECURITY_JOBS: SecurityJobsResult = {
  employees: [],
  totalResults: 0,
  nextPage: null,
};

function sqlEscape(value: string): string {
  return value.replace(/'/g, "''");
}

function normalizeDomain(domain: string): string {
  return domain.trim().toLowerCase().replace(/^www\./, "");
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

async function safeOrangeSliceCall<T>(
  label: string,
  fn: () => Promise<T>,
  fallback: T
): Promise<{ value: T; warning?: string }> {
  try {
    return { value: await fn() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Orange Slice ${label} failed:`, message);
    return { value: fallback, warning: `${label}: ${message}` };
  }
}

function crunchbaseAsLinkedinFallback(funding: FundingRow | undefined): LinkedinCompany {
  if (!funding) return null;
  return {
    name: funding.name,
    description: funding.short_description ?? funding.description,
    linkedin_url: funding.linkedin_url,
    employee_count: funding.num_employees_enum,
    website: funding.website_url,
  };
}

function hasCrunchbaseProfile(funding: FundingRow | undefined): boolean {
  if (!funding) return false;
  return Boolean(
    asString(funding.short_description) ||
      asString(funding.description) ||
      asString(funding.linkedin_url)
  );
}

function buildExternalSignals(
  companyName: string,
  domain: string,
  funding: FundingRow | undefined,
  linkedinCompany: LinkedinCompany,
  newsResults: NewsResult[],
  securityJobs: SecurityJobsResult
) {
  const companyLower = companyName.toLowerCase();
  const relevantNews = newsResults.filter((item) => {
    const haystack = `${item.title ?? ""} ${item.snippet ?? ""} ${item.link ?? ""}`.toLowerCase();
    return haystack.includes(companyLower) || haystack.includes(domain);
  });

  return {
    companyName,
    domain,
    description:
      asString(funding?.short_description) ??
      asString(funding?.description) ??
      asString(linkedinCompany?.description),
    fundingStage: asString(funding?.funding_stage) ?? asString(funding?.last_funding_type),
    totalFundingUsd: funding?.funding_total_usd ?? null,
    lastFundingDate: funding?.last_funding_date ?? null,
    lastFundingAmountUsd: funding?.last_funding_total_usd ?? null,
    employeeCount: linkedinCompany?.employee_count ?? funding?.num_employees_enum ?? null,
    headquarters: funding?.location_identifiers ?? null,
    operatingStatus: funding?.operating_status ?? null,
    investorCount: funding?.num_investors ?? null,
    linkedinUrl: asString(funding?.linkedin_url) ?? asString(linkedinCompany?.linkedin_url),
    securityHiringCount: securityJobs.totalResults ?? securityJobs.employees.length,
    securityTeamSample: securityJobs.employees.slice(0, 5).map((employee) => ({
      name: employee.lp_formatted_name,
      title: employee.lp_title,
      headline: employee.lp_headline,
    })),
    recentNews: relevantNews.slice(0, 8).map((item) => ({
      title: item.title,
      snippet: item.snippet,
      link: item.link,
    })),
  };
}

/**
 * Orange Slice enrichment — Crunchbase-first, then chain LinkedIn + hiring + news.
 * Slow B2B SQL calls are isolated so timeouts return partial data instead of failing.
 */
export const enrichWithOrangeSlice = internalAction({
  args: {
    customerId: v.id("customers"),
    workflowId: v.optional(v.string()),
    domain: v.string(),
    companyName: v.string(),
  },
  handler: async (ctx, { customerId, workflowId, domain, companyName }): Promise<EnrichmentResult> => {
    const log = async (
      substep: string,
      status: "running" | "completed" | "failed",
      message: string,
      extra?: { detail?: string; payload?: unknown }
    ) => {
      if (!workflowId) return;
      await ctx.runMutation(internal.agentRuns.logStep, {
        customerId,
        workflowId,
        step: "enrich",
        substep,
        status,
        message,
        runtime: "Action",
        detail: extra?.detail,
        payload: extra?.payload,
      });
    };

    const apiKey = process.env.ORANGE_SLICE_API_KEY;

    if (!apiKey) {
      await log("mock_fallback", "completed", "No API key — using mock enrichment data");
      return {
        source: "mock",
        data: {
          ...CANVA_MOCK_ENRICHMENT,
          company: companyName,
          domain,
          source: "mock_fallback",
        },
      };
    }

    const bareDomain = normalizeDomain(domain);
    const escapedDomain = sqlEscape(bareDomain);
    const escapedName = sqlEscape(companyName);
    const warnings: string[] = [];

    const liveData = await withApiKey(apiKey, async () => {
      configure({ apiKey });

      await log("crunchbase", "running", "crunchbaseSearch — funding & company profile", {
        detail: "orangeslice.crunchbaseSearch",
      });

      const fundingResult = await safeOrangeSliceCall(
        "crunchbase",
        () =>
          crunchbaseSearch({
            sql: `SELECT * FROM public.crunchbase_scraper_lean
              WHERE website_url ILIKE '%${escapedDomain}%'
                 OR name ILIKE '%${escapedName}%'
              ORDER BY CASE WHEN website_url ILIKE '%${escapedDomain}%' THEN 0 ELSE 1 END
              LIMIT 5`,
          }),
        [] as FundingRow[]
      );
      if (fundingResult.warning) warnings.push(fundingResult.warning);
      const fundingRows = fundingResult.value;
      const primaryFunding = fundingRows[0];

      await log("crunchbase", "completed", "Crunchbase profile fetched", {
        payload: {
          name: primaryFunding?.name,
          stage: primaryFunding?.funding_stage ?? primaryFunding?.last_funding_type,
          rows: fundingRows.length,
        },
      });

      const linkedinUrl = asString(primaryFunding?.linkedin_url);
      const crunchbaseProfile = hasCrunchbaseProfile(primaryFunding);

      await log("web_search", "running", "webSearch — funding & company news", {
        detail: "orangeslice.webSearch",
      });

      const [newsFundingResult, newsCompanyResult] = await Promise.all([
        safeOrangeSliceCall(
          "webSearch.funding",
          () =>
            webSearch({
              query: `"${companyName}" ${bareDomain} funding investors`,
              domain: bareDomain,
            }),
          EMPTY_WEB_SEARCH
        ),
        safeOrangeSliceCall(
          "webSearch.company",
          () =>
            webSearch({
              query: `"${companyName}" site:${bareDomain} OR site:linkedin.com/company security hiring`,
              domain: bareDomain,
            }),
          EMPTY_WEB_SEARCH
        ),
      ]);
      if (newsFundingResult.warning) warnings.push(newsFundingResult.warning);
      if (newsCompanyResult.warning) warnings.push(newsCompanyResult.warning);

      const newsCount =
        (newsFundingResult.value.results?.length ?? 0) +
        (newsCompanyResult.value.results?.length ?? 0);

      await log("web_search", "completed", `Web search returned ${newsCount} results`);

      let linkedinCompany: LinkedinCompany = crunchbaseAsLinkedinFallback(primaryFunding);

      if (linkedinUrl && !crunchbaseProfile) {
        await log("linkedin", "running", "companyLinkedinEnrich via LinkedIn URL", {
          detail: linkedinUrl,
        });
        const linkedinResult = await safeOrangeSliceCall(
          "companyLinkedinEnrich",
          () => companyLinkedinEnrich({ url: linkedinUrl }),
          null
        );
        if (linkedinResult.warning) warnings.push(linkedinResult.warning);
        if (linkedinResult.value) linkedinCompany = linkedinResult.value as LinkedinCompany;
        await log("linkedin", "completed", "LinkedIn company profile enriched");
      } else if (!crunchbaseProfile) {
        await log("linkedin", "running", "companyLinkedinEnrich by domain", {
          detail: bareDomain,
        });
        const linkedinResult = await safeOrangeSliceCall(
          "companyLinkedinEnrich",
          () => companyLinkedinEnrich({ domain: bareDomain }),
          null
        );
        if (linkedinResult.warning) warnings.push(linkedinResult.warning);
        if (linkedinResult.value) linkedinCompany = linkedinResult.value as LinkedinCompany;
        await log("linkedin", "completed", "LinkedIn company profile enriched");
      } else if (linkedinUrl) {
        await log("linkedin", "completed", "Skipped LinkedIn SQL — using Crunchbase profile", {
          detail: "Avoid B2B SQL timeout",
        });
        warnings.push(
          "companyLinkedinEnrich: skipped (using Crunchbase profile to avoid B2B SQL timeout)"
        );
      }

      let securityJobs = EMPTY_SECURITY_JOBS;
      if (linkedinUrl) {
        await log("security_hiring", "running", "companyGetEmployeesFromLinkedin — security roles", {
          detail: linkedinUrl,
        });
        const securityResult = await safeOrangeSliceCall(
          "companyGetEmployeesFromLinkedin",
          () =>
            companyGetEmployeesFromLinkedin({
              linkedinUrl,
              titleVariations: [
                "CISO",
                "Chief Information Security Officer",
                "Security Engineer",
                "Head of Security",
                "VP Security",
              ],
              limit: 10,
            }),
          EMPTY_SECURITY_JOBS
        );
        if (securityResult.warning) warnings.push(securityResult.warning);
        securityJobs = securityResult.value;
        await log("security_hiring", "completed", "Security hiring scan complete", {
          payload: { count: securityJobs.totalResults ?? securityJobs.employees.length },
        });
      }

      const newsResults = [
        ...(newsFundingResult.value.results ?? []),
        ...(newsCompanyResult.value.results ?? []),
      ];

      const signals = buildExternalSignals(
        companyName,
        bareDomain,
        primaryFunding,
        linkedinCompany,
        newsResults,
        securityJobs
      );

      await log("signals", "completed", "Built external signals object for OpenAI", {
        payload: signals,
      });

      return {
        funding: fundingRows,
        linkedinCompany,
        news: {
          results: newsResults,
          filteredForReasoning: signals.recentNews,
        },
        securityJobs,
        signals,
        warnings,
        partial: warnings.length > 0,
      };
    });

    return {
      source: "orange_slice",
      data: {
        company: companyName,
        domain: bareDomain,
        ...liveData,
        source: "orange_slice",
      },
    };
  },
});
