"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { configure, integrations, withApiKey } from "orangeslice";
import { internal } from "../_generated/api";

type SendPayload = {
  customerName: string;
  recipientEmail: string;
  emailDraft: string;
  subject: string;
};

function formatGmailError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const apiKeyHint =
    "Make sure the ORANGE_SLICE_API_KEY on Convex is from the same Orange Slice account where Gmail is connected (run `npx orangeslice auth status`, copy key to .env.local, then `npm run env:sync`).";

  if (message.includes("401") || message.includes("Invalid API key") || message.includes("Composio")) {
    return [
      "Gmail send failed: Orange Slice → Composio returned 401 (integration broker auth error).",
      "Reconnecting Gmail in the dashboard may not help if Convex is using a different Orange Slice API key than your browser session.",
      apiKeyHint,
    ].join(" ");
  }

  if (message.includes("404") || message.toLowerCase().includes("not connected")) {
    return `Gmail is not connected for this Orange Slice API key. ${apiKeyHint}`;
  }

  return `${message} ${apiKeyHint}`;
}

/** Orange Slice list() often omits hasOauthToken — verify with getProfile instead. */
async function verifyGmailReady(): Promise<void> {
  const { integrations: connected } = await integrations.list({ provider: "gmail" });
  const gmail = connected.find((item) => item.provider === "gmail" && item.isActive);

  if (!gmail) {
    throw new Error(
      "No active Gmail integration for this Orange Slice API key. Connect Gmail on the same account as ORANGE_SLICE_API_KEY in Convex."
    );
  }

  const profile = (await integrations.gmail.getProfile()) as {
    successful?: boolean;
    data?: { emailAddress?: string };
    error?: string;
  };

  if (!profile.successful) {
    throw new Error(profile.error ?? "Gmail getProfile failed");
  }
}

/**
 * Send the AI outreach draft via Orange Slice Gmail integration.
 */
export const sendOutreachEmail = action({
  args: { opportunityId: v.id("opportunities") },
  handler: async (
    ctx,
    { opportunityId }
  ): Promise<{ sent: true; recipient: string; subject: string }> => {
    const payload: SendPayload | null = await ctx.runQuery(
      internal.opportunities.getSendPayload,
      { opportunityId }
    );

    if (!payload) {
      throw new Error("Opportunity not found");
    }

    const apiKey = process.env.ORANGE_SLICE_API_KEY;
    if (!apiKey) {
      throw new Error("ORANGE_SLICE_API_KEY is not configured on Convex");
    }

    try {
      const result = await withApiKey(apiKey, async () => {
        configure({ apiKey });
        await verifyGmailReady();

        return integrations.gmail.sendEmail({
          recipient_email: payload.recipientEmail,
          subject: payload.subject,
          body: payload.emailDraft,
        });
      });

      const sendResult = result as { successful?: boolean; error?: string };
      if (!sendResult.successful) {
        throw new Error(sendResult.error ?? "Gmail send failed");
      }
    } catch (error) {
      throw new Error(formatGmailError(error));
    }

    await ctx.runMutation(internal.opportunities.markEmailSent, { opportunityId });

    return {
      sent: true,
      recipient: payload.recipientEmail,
      subject: payload.subject,
    };
  },
});

/** Debug helper — confirms which Gmail mailbox Convex's Orange Slice key can access. */
export const checkGmailStatus = action({
  args: {},
  handler: async (): Promise<{
    connected: boolean;
    emailAddress?: string;
    integrations: Array<{ provider: string; displayName: string; isActive: boolean }>;
    error?: string;
  }> => {
    const apiKey = process.env.ORANGE_SLICE_API_KEY;
    if (!apiKey) {
      return { connected: false, integrations: [], error: "No ORANGE_SLICE_API_KEY on Convex" };
    }

    try {
      return await withApiKey(apiKey, async () => {
        configure({ apiKey });

        const { integrations: connected } = await integrations.list();
        const summary = connected.map((item) => ({
          provider: item.provider,
          displayName: item.displayName,
          isActive: item.isActive,
        }));

        const hasGmail = connected.some((item) => item.provider === "gmail" && item.isActive);

        try {
          const profile = (await integrations.gmail.getProfile()) as {
            successful?: boolean;
            data?: { emailAddress?: string };
            error?: string;
          };

          if (!profile.successful) {
            return {
              connected: false,
              integrations: summary,
              error: profile.error ?? "Gmail getProfile failed",
            };
          }

          return {
            connected: true,
            emailAddress: profile.data?.emailAddress,
            integrations: summary,
          };
        } catch (profileError) {
          const profileMessage =
            profileError instanceof Error ? profileError.message : String(profileError);

          return {
            connected: false,
            integrations: summary,
            error: hasGmail
              ? `Gmail is listed as connected but Composio execution failed: ${profileMessage}`
              : profileMessage,
          };
        }
      });
    } catch (error) {
      return {
        connected: false,
        integrations: [],
        error: error instanceof Error ? error.message : String(error),
      };
    }
  },
});
