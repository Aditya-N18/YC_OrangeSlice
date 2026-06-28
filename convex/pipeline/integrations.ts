"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import {
  configure,
  ctx as orangeCtx,
  integrations,
  withApiKey,
} from "orangeslice";
import { internal } from "../_generated/api";

type SyncProviders = Record<string, unknown>;

type RecommendedProduct = {
  product: string;
  why: string;
  confidence: number;
  estimatedArr: number;
};

type OpportunitySyncInput = {
  customerName: string;
  domain: string;
  accountOwner: string;
  accountOwnerEmail?: string;
  enterpriseReadinessScore: number;
  potentialArr: number;
  executiveSummary: string;
  emailDraft: string;
  recommendedProducts: RecommendedProduct[];
};

async function safeSync(
  label: string,
  fn: () => Promise<unknown>
): Promise<{ data?: unknown; warning?: string }> {
  try {
    return { data: await fn() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Orange Slice sync ${label} failed:`, message);
    return { warning: `${label}: ${message}` };
  }
}

function buildCrmNotes(args: OpportunitySyncInput): string {
  const products = args.recommendedProducts
    .map(
      (p) =>
        `• ${p.product} (+$${p.estimatedArr.toLocaleString()}, ${Math.round(p.confidence * 100)}% confidence): ${p.why}`
    )
    .join("\n");

  return [
    `SignalFlow AI Growth Engineer — Expansion Opportunity`,
    ``,
    `Enterprise Readiness Score: ${args.enterpriseReadinessScore}/100`,
    `Potential ARR: $${args.potentialArr.toLocaleString()}`,
    `Account Owner: ${args.accountOwner}`,
    args.accountOwnerEmail ? `Contact Email: ${args.accountOwnerEmail}` : "",
    `Domain: ${args.domain}`,
    ``,
    `Executive Summary:`,
    args.executiveSummary,
    ``,
    `Recommended Products:`,
    products || "—",
    ``,
    `Outreach Email Draft:`,
    args.emailDraft,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

function formatSlackMessage(args: OpportunitySyncInput): string {
  const products =
    args.recommendedProducts.length > 0
      ? args.recommendedProducts.map((p) => p.product).join(", ")
      : "See opportunity for details";
  return [
    `*New expansion opportunity — ${args.customerName}*`,
    `Domain: ${args.domain} · Owner: ${args.accountOwner}`,
    `Enterprise readiness: *${args.enterpriseReadinessScore}/100* · Potential ARR: *+$${args.potentialArr.toLocaleString()}*`,
    `Recommended: ${products}`,
    args.executiveSummary.slice(0, 400),
  ].join("\n");
}

type SlackChannelInfo = { id?: string; name?: string; is_member?: boolean };

async function resolveSlackChannel(): Promise<string> {
  const configured = process.env.ORANGE_SLICE_SLACK_CHANNEL?.trim();
  if (configured) {
    if (/^C[A-Z0-9]+$/i.test(configured)) return configured;
    return configured.startsWith("#") ? configured : `#${configured}`;
  }

  const list = (await integrations.slack.conversationsList({
    types: "public_channel",
    exclude_archived: true,
    limit: 200,
  })) as { channels?: SlackChannelInfo[] };

  const channels = list.channels ?? [];
  const preferredNames = ["general", "random", "all-trendmaxxing"];
  for (const name of preferredNames) {
    const match = channels.find((channel) => channel.name === name);
    if (match?.id) return match.id;
  }

  const allWorkspace = channels.find((channel) => channel.name?.startsWith("all-"));
  if (allWorkspace?.id) return allWorkspace.id;

  const memberChannel = channels.find((channel) => channel.is_member && channel.id);
  if (memberChannel?.id) return memberChannel.id;

  const first = channels[0]?.id;
  if (first) return first;

  throw new Error(
    "No Slack channel found. Set ORANGE_SLICE_SLACK_CHANNEL (e.g. #all-trendmaxxing)."
  );
}

async function syncViaSlackWebhook(text: string): Promise<SyncProviders | null> {
  const webhook = process.env.SLACK_WEBHOOK_URL;
  if (!webhook) return null;

  const response = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    throw new Error(`Slack webhook failed: ${response.status}`);
  }
  return { slackChannel: "webhook", ok: true };
}

async function syncToHubspot(args: OpportunitySyncInput): Promise<SyncProviders> {
  const notes = buildCrmNotes(args);
  const dealName = `${args.customerName} — Enterprise Expansion`;

  const search = (await integrations.hubspot.searchCompanies({
    filterGroups: [
      {
        filters: [{ propertyName: "domain", operator: "EQ", value: args.domain }],
      },
    ],
    limit: 1,
  })) as { results?: Array<{ id: string }> };

  let companyId = search.results?.[0]?.id;
  if (!companyId) {
    const created = (await integrations.hubspot.createCompany({
      properties: {
        name: args.customerName,
        domain: args.domain,
        description: args.executiveSummary.slice(0, 500),
      },
    })) as { id: string };
    companyId = created.id;
  }

  const dealProperties: Record<string, string> = {
    dealname: dealName,
    amount: String(args.potentialArr),
    dealstage: "appointmentscheduled",
    pipeline: "default",
    description: [
      `Score: ${args.enterpriseReadinessScore}/100`,
      args.executiveSummary.slice(0, 400),
      args.accountOwnerEmail ? `Contact: ${args.accountOwnerEmail}` : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  };

  const ownerId = process.env.ORANGE_SLICE_HUBSPOT_OWNER_ID;
  if (ownerId) dealProperties.hubspot_owner_id = ownerId;

  const deal = (await integrations.hubspot.createDeal({
    properties: dealProperties,
    associations: [
      {
        to: { id: companyId },
        types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 5 }],
      },
    ],
  })) as { id: string };

  const note = (await integrations.hubspot.createNote({
    properties: {
      hs_note_body: notes.replace(/\n/g, "<br>"),
      hs_timestamp: new Date().toISOString(),
    },
    associations: [
      {
        to: { id: deal.id },
        types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 214 }],
      },
    ],
  })) as { id: string };

  return {
    hubspotDealId: deal.id,
    hubspotCompanyId: companyId,
    hubspotNoteId: note.id,
    dealName,
  };
}

async function findOrCreateAttioCompany(
  args: OpportunitySyncInput
): Promise<{ recordId?: string; webUrl?: string }> {
  const search = (await integrations.attio.searchRecords({
    query: args.customerName,
    objects: ["companies"],
    request_as: { type: "workspace" },
    limit: 5,
  })) as {
    data?: Array<{ id?: { record_id?: string }; web_url?: string }>;
  };

  const existing = search.data?.[0];
  if (existing?.id?.record_id) {
    return { recordId: existing.id.record_id, webUrl: existing.web_url };
  }

  const created = (await integrations.attio.createRecord({
    object: "companies",
    data: {
      values: {
        name: [{ value: args.customerName }],
      },
    },
  })) as { data?: { id?: { record_id?: string }; web_url?: string } };

  return {
    recordId: created.data?.id?.record_id,
    webUrl: created.data?.web_url,
  };
}

function isAttioDealsDisabled(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("standard_object_disabled") ||
    message.includes("must be enabled by a Workspace admin")
  );
}

function isAttioDealCreationFailure(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    isAttioDealsDisabled(error) ||
    message.includes("missing_value") ||
    message.includes("invalid_request_error")
  );
}

async function resolveAttioDealOwner(accountOwnerEmail?: string): Promise<string> {
  const preferredEmail =
    process.env.ORANGE_SLICE_ATTIO_OWNER_EMAIL ?? accountOwnerEmail;

  const members = (await integrations.attio.listWorkspaceMembers()) as {
    data?: Array<{
      id?: { workspace_member_id?: string };
      email_address?: string;
    }>;
  };

  const list = members.data ?? [];
  if (preferredEmail) {
    const match = list.find(
      (member) =>
        member.email_address?.toLowerCase() === preferredEmail.toLowerCase()
    );
    if (match?.id?.workspace_member_id) return match.id.workspace_member_id;
  }

  const fallback = list[0]?.id?.workspace_member_id;
  if (!fallback) {
    throw new Error("No Attio workspace members found for deal owner");
  }
  return fallback;
}

async function resolveAttioDealStage(): Promise<string> {
  const statuses = (await integrations.attio.listStatuses({
    target: "objects",
    target_identifier: "deals",
    attribute: "stage",
  })) as {
    data?: Array<{ title?: string; is_archived?: boolean }>;
  };

  const active = (statuses.data ?? []).filter((status) => !status.is_archived);
  const preferred =
    active.find((status) => status.title?.toLowerCase() === "lead") ?? active[0];
  if (!preferred?.title) {
    throw new Error("No Attio deal stage statuses configured");
  }
  return preferred.title;
}

async function createAttioDeal(
  dealName: string,
  potentialArr: number,
  options?: { companyRecordId?: string; accountOwnerEmail?: string }
): Promise<{ data?: { id?: { record_id?: string }; web_url?: string } }> {
  const [ownerId, stageTitle] = await Promise.all([
    resolveAttioDealOwner(options?.accountOwnerEmail),
    resolveAttioDealStage(),
  ]);

  const values: Record<string, unknown> = {
    name: [{ value: dealName }],
    stage: [{ status: stageTitle }],
    owner: [
      {
        referenced_actor_type: "workspace-member",
        referenced_actor_id: ownerId,
      },
    ],
    value: [{ currency_value: potentialArr }],
  };

  if (options?.companyRecordId) {
    values.associated_company = [
      {
        target_object: "companies",
        target_record_id: options.companyRecordId,
      },
    ];
  }

  return (await integrations.attio.createRecord({
    object: "deals",
    data: { values },
  })) as { data?: { id?: { record_id?: string }; web_url?: string } };
}

async function createAttioCompanyTask(
  companyRecordId: string,
  dealName: string,
  notes: string
): Promise<string | undefined> {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);

  const task = (await integrations.attio.createTask({
    data: {
      content: `${dealName}\n\n${notes.slice(0, 1500)}`,
      format: "plaintext",
      deadline_at: deadline.toISOString(),
      is_completed: false,
      assignees: [],
      linked_records: [{ target_object: "companies", target_record_id: companyRecordId }],
    },
  })) as { data?: { id?: { task_id?: string } } };

  return task.data?.id?.task_id;
}

async function syncToAttio(args: OpportunitySyncInput): Promise<SyncProviders> {
  const notes = buildCrmNotes(args);
  const dealName = `${args.customerName} — Enterprise Expansion`;

  const company = await findOrCreateAttioCompany(args);
  if (!company.recordId) {
    throw new Error("Could not find or create Attio company");
  }

  let dealRecordId: string | undefined;
  let attioWebUrl = company.webUrl;
  let attioMode: "deal" | "company" = "company";
  let attioTaskId: string | undefined;

  try {
    const deal = await createAttioDeal(dealName, args.potentialArr, {
      companyRecordId: company.recordId,
      accountOwnerEmail: args.accountOwnerEmail,
    });
    dealRecordId = deal.data?.id?.record_id;
    if (deal.data?.web_url) attioWebUrl = deal.data.web_url;
    if (dealRecordId) attioMode = "deal";
  } catch (error) {
    if (!isAttioDealCreationFailure(error)) throw error;
    console.warn(
      "[CRM sync] Attio deal creation failed — syncing company + note + task:",
      error instanceof Error ? error.message : error
    );
    try {
      attioTaskId = await createAttioCompanyTask(company.recordId, dealName, notes);
    } catch (taskError) {
      console.warn("[CRM sync] Attio task skipped:", taskError);
    }
  }

  let attioNoteId: string | undefined;

  if (dealRecordId) {
    const dealNote = (await integrations.attio.createNote({
      data: {
        parent_object: "deals",
        parent_record_id: dealRecordId,
        title: `SignalFlow — ${args.customerName} outreach`,
        format: "plaintext",
        content: notes,
      },
    })) as { data?: { id?: { note_id?: string } } };
    attioNoteId = dealNote.data?.id?.note_id;
  } else {
    const companyNote = (await integrations.attio.createNote({
      data: {
        parent_object: "companies",
        parent_record_id: company.recordId,
        title: `SignalFlow — ${dealName}`,
        format: "plaintext",
        content: notes,
      },
    })) as { data?: { id?: { note_id?: string } } };
    attioNoteId = companyNote.data?.id?.note_id;
  }

  return {
    attioDealRecordId: dealRecordId,
    attioCompanyRecordId: company.recordId,
    attioNoteId,
    attioTaskId,
    attioWebUrl,
    attioMode,
    dealName,
  };
}

async function syncToSlack(args: OpportunitySyncInput): Promise<SyncProviders> {
  const text = formatSlackMessage(args);
  const channel = await resolveSlackChannel();

  try {
    const result = (await integrations.slack.chatPostMessage({
      channel,
      text,
    })) as { channel?: string; ts?: string; ok?: boolean };

    return { slackChannel: result.channel ?? channel, slackTs: result.ts, ok: result.ok };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("channel_not_found") || message.includes("not_in_channel")) {
      const webhookResult = await syncViaSlackWebhook(text);
      if (webhookResult) return webhookResult;
      throw new Error(
        `${message} Set ORANGE_SLICE_SLACK_CHANNEL to a channel in your workspace (e.g. #all-trendmaxxing).`
      );
    }
    throw error;
  }
}

async function syncToSpreadsheet(args: OpportunitySyncInput): Promise<SyncProviders> {
  const spreadsheetId = process.env.ORANGE_SLICE_SPREADSHEET_ID;
  if (!spreadsheetId) {
    throw new Error("ORANGE_SLICE_SPREADSHEET_ID not configured");
  }

  const result = await orangeCtx.spreadsheet(spreadsheetId).sheet("opportunities").addRows({
    customer: args.customerName,
    domain: args.domain,
    account_owner: args.accountOwner,
    account_owner_email: args.accountOwnerEmail ?? "",
    score: args.enterpriseReadinessScore,
    potential_arr: args.potentialArr,
    summary: args.executiveSummary,
    email_draft: args.emailDraft,
    created_at: new Date().toISOString(),
  });

  return { spreadsheetId, rowIds: result.rowIds };
}

/**
 * Push a created opportunity to HubSpot, Attio, and other Orange Slice integrations.
 * Runs after the AI email draft is ready so CRM records include the full outreach copy.
 */
export const pushOpportunityToIntegrations = internalAction({
  args: {
    opportunityId: v.id("opportunities"),
    workflowId: v.optional(v.string()),
    customerId: v.optional(v.id("customers")),
    customerName: v.string(),
    domain: v.string(),
    accountOwner: v.string(),
    accountOwnerEmail: v.optional(v.string()),
    enterpriseReadinessScore: v.number(),
    potentialArr: v.number(),
    executiveSummary: v.string(),
    emailDraft: v.string(),
    recommendedProducts: v.array(
      v.object({
        product: v.string(),
        why: v.string(),
        confidence: v.number(),
        estimatedArr: v.number(),
      })
    ),
  },
  handler: async (actionCtx, args) => {
    const apiKey = process.env.ORANGE_SLICE_API_KEY;

    const logSync = async (
      substep: string,
      status: "running" | "completed" | "failed",
      message: string,
      extra?: { detail?: string; payload?: unknown }
    ) => {
      if (!args.workflowId || !args.customerId) return;
      await actionCtx.runMutation(internal.agentRuns.logStep, {
        customerId: args.customerId,
        workflowId: args.workflowId,
        step: "sync_crm",
        substep,
        status,
        message,
        runtime: "Action",
        detail: extra?.detail,
        payload: extra?.payload,
      });
    };

    if (!apiKey) {
      await logSync("integrations", "failed", "No ORANGE_SLICE_API_KEY configured");
      return { synced: false, providers: {}, warnings: ["No ORANGE_SLICE_API_KEY"] };
    }

    const syncInput: OpportunitySyncInput = {
      customerName: args.customerName,
      domain: args.domain,
      accountOwner: args.accountOwner,
      accountOwnerEmail: args.accountOwnerEmail,
      enterpriseReadinessScore: args.enterpriseReadinessScore,
      potentialArr: args.potentialArr,
      executiveSummary: args.executiveSummary,
      emailDraft: args.emailDraft,
      recommendedProducts: args.recommendedProducts,
    };

    const providers: SyncProviders = {};
    const warnings: string[] = [];

    await withApiKey(apiKey, async () => {
      configure({ apiKey });

      const { integrations: connected } = await integrations.list();
      const active = connected.filter((item) => item.isActive);
      const activeProviders = new Set(active.map((item) => item.provider));

      if (activeProviders.has("hubspot")) {
        await logSync("hubspot", "running", "integrations.hubspot — company + deal + note", {
          detail: "pushOpportunityToIntegrations",
        });
        const result = await safeSync("hubspot", () => syncToHubspot(syncInput));
        if (result.data) {
          providers.hubspot = result.data;
          console.log("[CRM sync] HubSpot:", JSON.stringify(result.data));
          await logSync("hubspot", "completed", "HubSpot deal created", {
            payload: result.data,
          });
        }
        if (result.warning) {
          warnings.push(result.warning);
          await logSync("hubspot", "failed", result.warning);
        }
      }

      if (activeProviders.has("attio")) {
        await logSync("attio", "running", "integrations.attio — company + deal + note", {
          detail: "pushOpportunityToIntegrations",
        });
        const result = await safeSync("attio", () => syncToAttio(syncInput));
        if (result.data) {
          providers.attio = result.data;
          console.log("[CRM sync] Attio:", JSON.stringify(result.data));
          await logSync("attio", "completed", "Attio records synced", {
            payload: result.data,
          });
        }
        if (result.warning) {
          warnings.push(result.warning);
          await logSync("attio", "failed", result.warning);
        }
      }

      if (activeProviders.has("slack")) {
        await logSync("slack", "running", "integrations.slack.chatPostMessage", {
          detail: process.env.ORANGE_SLICE_SLACK_CHANNEL ?? "auto-resolve channel",
        });
        const result = await safeSync("slack", () => syncToSlack(syncInput));
        if (result.data) {
          providers.slack = result.data;
          await logSync("slack", "completed", "Slack alert posted", { payload: result.data });
        }
        if (result.warning) {
          warnings.push(result.warning);
          await logSync("slack", "failed", result.warning);
        }
      }

      if (process.env.ORANGE_SLICE_SPREADSHEET_ID) {
        const result = await safeSync("spreadsheet", () => syncToSpreadsheet(syncInput));
        if (result.data) providers.spreadsheet = result.data;
        if (result.warning) warnings.push(result.warning);
      }
    });

    const synced = Object.keys(providers).length > 0;

    if (warnings.length > 0) {
      console.warn("[CRM sync] warnings:", warnings.join(" | "));
    }

    await actionCtx.runMutation(internal.pipeline.actions.saveIntegrationSync, {
      opportunityId: args.opportunityId,
      integrationSync: { providers, warnings, syncedAt: Date.now() },
    });

    return { synced, providers, warnings };
  },
});
