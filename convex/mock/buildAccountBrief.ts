import type { PortfolioAccount } from "./portfolio";
import { CANVA_ACCOUNT_BRIEF } from "./canvaContextBrief";

function formatMoney(n: number): string {
  return `$${n.toLocaleString()}`;
}

function telemetrySummary(t: Record<string, unknown>): string {
  const cloud = (t.cloudProviders as string[])?.join(", ") ?? "Unknown";
  const identity = (t.identityProviders as string[])?.join(", ") ?? "Unknown";
  const k8s = t.kubernetesClusters ?? "?";
  const assets = t.assetInventory as Record<string, number> | undefined;
  const assetTotal = assets
    ? Object.values(assets).reduce((a, b) => a + b, 0)
    : null;
  const sec = t.securityArchitecture as Record<string, boolean> | undefined;
  const enabledSurfaces = sec
    ? Object.entries(sec)
        .filter(([, on]) => on)
        .map(([k]) => k)
        .join(", ")
    : "endpoints";

  return [
    `- **Cloud:** ${cloud}`,
    `- **Identity:** ${identity}`,
    `- **Kubernetes:** ${k8s} clusters`,
    assetTotal ? `- **Total assets:** ~${assetTotal.toLocaleString()}` : null,
    `- **Security surfaces covered:** ${enabledSurfaces || "endpoints only"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function accountTier(account: PortfolioAccount): string {
  if (account.isHero) return "Hero demo account (live pipeline)";
  if (account.opportunity) return "Active expansion opportunity";
  return "Monitored baseline account";
}

/** Builds a markdown account brief from portfolio seed data. */
export function buildAccountBrief(account: PortfolioAccount): string {
  if (account.isHero) return CANVA_ACCOUNT_BRIEF;

  const t = account.telemetry;
  const products = account.productsOwned.join(", ");
  const tickets = account.support.tickets.map((t) => `- "${t}"`).join("\n");
  const features = Object.entries(account.features)
    .map(([k, v]) => `- **${k}:** ${v}`)
    .join("\n");

  const oppSection = account.opportunity
    ? `## Expansion opportunity (pre-scored)

**Enterprise readiness:** ${account.opportunity.enterpriseReadinessScore}/100  
**Potential incremental ARR:** ${formatMoney(account.opportunity.potentialArr)}  
**Contact now:** ${account.opportunity.shouldContactNow ? "Yes" : "Monitor"}

${account.opportunity.executiveSummary}

### Recommended products
${account.opportunity.recommendedProducts
  .map(
    (p, i) =>
      `${i + 1}. **${p.product}** (${Math.round(p.confidence * 100)}% confidence, +${formatMoney(p.estimatedArr)} ARR) — ${p.why}`
  )
  .join("\n")}

### Key maturity signals
${account.opportunity.maturitySignals
  .map((s) => `- **${s.title}:** ${s.conclusion}`)
  .join("\n")}
`
    : `## Expansion status

No pre-baked opportunity yet — account is on **monitoring watch**. Run the agent pipeline or watch for telemetry/support shifts before outreach.

**Signals to watch:** cloud adoption, K8s growth, identity provider changes, enterprise feature usage, compliance-related support tickets.
`;

  const phaseNote =
    account.phase === "enterprise_shift"
      ? "Already showing enterprise-shift signals in telemetry and support."
      : "Baseline phase — infrastructure may shift after simulate or real-world growth.";

  return `# Account Brief — ${account.name}

**Document type:** Customer context (account brief)  
**Portfolio tier:** ${accountTier(account)}  
**Last updated:** June 2026  
**Account owner (AE):** ${account.accountOwner}  
**Customer domain:** ${account.domain}

---

## Who they are

${account.name} (${account.domain}) is a SignalFlow portfolio customer on the **${account.plan}** plan. ${phaseNote}

---

## Current relationship with us

| Field | Value |
|-------|-------|
| Plan | ${account.plan} |
| Annual contract value | ${formatMoney(account.contractValue)} |
| Products owned | ${products} |
| Renewal date | ${account.renewalDate} |
| Last AE meeting | ${account.lastMeeting ?? "Not recorded"} |
| Account owner | ${account.accountOwner} |
| AE email | ${account.accountOwnerEmail} |
| Phase | ${account.phase} |

---

## Infrastructure snapshot

${telemetrySummary(t)}

---

## Support tickets (buying intent signals)

${tickets || "_No recent tickets_"}

---

## Product feature adoption

${features}

---

${oppSection}

---

## Outreach tone & constraints

- Lead with **observed signals** from telemetry and support — not generic pitch language
- Reference **products they already own:** ${products}
- Account owner for email drafts: **${account.accountOwner}**
- Renewal date: **${account.renewalDate}** — use for urgency when score is high
- Do not recommend products they already have unless upselling tier or add-on modules

---

## What this document is for

Narrative context for the SignalFlow AI reasoning agent. Structured evidence lives in Convex tables; this brief adds relationship framing and expansion strategy.
`;
}
