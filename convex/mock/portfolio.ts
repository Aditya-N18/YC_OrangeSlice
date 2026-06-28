/**
 * 20-account demo portfolio — Convex is the source of truth.
 * Canva = live hero (simulate runs real pipeline). Others with `opportunity`
 * get pre-baked inbox entries; the rest are monitored baseline accounts.
 */

import {
  CANVA_BEFORE,
  CANVA_CRM,
  MID_CUSTOMER,
  QUIET_CUSTOMER,
} from "./canva";

export type PreBakedOpportunity = {
  enterpriseReadinessScore: number;
  potentialArr: number;
  shouldContactNow: boolean;
  executiveSummary: string;
  maturitySignals: Array<{
    id: string;
    title: string;
    evidence: string[];
    conclusion: string;
  }>;
  recommendedProducts: Array<{
    product: string;
    why: string;
    confidence: number;
    estimatedArr: number;
  }>;
  emailDraft: string;
  status?: "new" | "actioned";
};

export type PortfolioAccount = {
  name: string;
  domain: string;
  slug: string;
  plan: string;
  contractValue: number;
  renewalDate: string;
  accountOwner: string;
  accountOwnerEmail: string;
  lastMeeting?: string;
  productsOwned: string[];
  phase: "baseline" | "enterprise_shift";
  latestScore?: number;
  telemetry: Record<string, unknown>;
  support: { tickets: string[] };
  features: Record<string, number>;
  opportunity?: PreBakedOpportunity;
  isHero?: boolean;
};

const OWNER_EMAIL = "adityanagpal131@gmail.com";

function telemetry(
  name: string,
  opts: {
    plan: string;
    k8s: number;
    workstations: number;
    cloud: boolean;
    identity: boolean;
    containers: boolean;
    rbac: boolean;
  }
): Record<string, unknown> {
  const cloudProviders = opts.cloud
    ? opts.k8s > 20
      ? ["AWS", "Azure", "GCP"]
      : ["AWS", "GCP"]
    : ["AWS"];
  const identityProviders = opts.identity
    ? ["Okta", "Azure AD"]
    : ["Google Workspace"];

  return {
    customer: name,
    timestamp: "2026-06-27",
    cloudProviders,
    identityProviders,
    kubernetesClusters: opts.k8s,
    assetInventory: {
      workstations: opts.workstations,
      servers: Math.round(opts.workstations * 0.15),
      cloudVMs: Math.round(opts.workstations * 0.25),
      containers: opts.containers ? opts.k8s * 80 : opts.k8s * 5,
    },
    securityArchitecture: {
      endpoints: true,
      cloud: opts.cloud,
      containers: opts.containers,
      identity: opts.identity,
      email: opts.plan !== "Starter",
      saas: opts.cloud && opts.identity,
    },
    enterpriseFeatures: {
      rbac: opts.rbac,
      auditLogs: opts.rbac,
      policyGroups: opts.rbac && opts.k8s > 10,
      complianceReports: opts.plan === "Enterprise",
    },
  };
}

function opp(
  score: number,
  arr: number,
  summary: string,
  products: PreBakedOpportunity["recommendedProducts"],
  signals: PreBakedOpportunity["maturitySignals"],
  owner: string,
  customerName: string,
  contactNow = score >= 75
): PreBakedOpportunity {
  return {
    enterpriseReadinessScore: score,
    potentialArr: arr,
    shouldContactNow: contactNow,
    executiveSummary: summary,
    maturitySignals: signals,
    recommendedProducts: products,
    emailDraft: `Hi ${owner},

I've been tracking ${customerName}'s infrastructure and security maturity signals — ${summary.slice(0, 120).toLowerCase()}...

I'd love to share how our Enterprise platform maps to what your team is building. Do you have 30 minutes this week?

Best,
SignalFlow AI Growth Engineer`,
    status: "new",
  };
}

/** Exactly 20 accounts */
export const PORTFOLIO_ACCOUNTS: PortfolioAccount[] = [
  {
    name: "Canva",
    domain: "canva.com",
    slug: "canva",
    plan: CANVA_CRM.plan,
    contractValue: CANVA_CRM.contractValue,
    renewalDate: CANVA_CRM.renewalDate,
    accountOwner: CANVA_CRM.accountOwner,
    accountOwnerEmail: CANVA_CRM.accountOwnerEmail,
    lastMeeting: CANVA_CRM.lastMeeting,
    productsOwned: CANVA_CRM.productsOwned,
    phase: "baseline",
    telemetry: CANVA_BEFORE.telemetry,
    support: CANVA_BEFORE.support,
    features: CANVA_BEFORE.features,
    isHero: true,
  },
  {
    name: "Stripe",
    domain: "stripe.com",
    slug: "stripe",
    plan: "Enterprise",
    contractValue: 420000,
    renewalDate: "2026-09-15",
    accountOwner: "Sarah",
    accountOwnerEmail: OWNER_EMAIL,
    lastMeeting: "2026-02-20",
    productsOwned: ["Endpoint Protection", "Cloud Security Suite"],
    phase: "enterprise_shift",
    latestScore: 92,
    telemetry: telemetry("Stripe", {
      plan: "Enterprise",
      k8s: 120,
      workstations: 4500,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: {
      tickets: [
        "Need FedRAMP documentation for subsidiary",
        "SCIM provisioning for 3 business units",
        "Unified audit export across AWS and GCP",
      ],
    },
    features: { rbac: 2100, policyGroups: 480, auditLogs: 890, cloudPolicies: 156 },
    opportunity: opp(
      92,
      185000,
      "Stripe has scaled to 120 Kubernetes clusters across three cloud providers with explicit support requests for SCIM, FedRAMP docs, and cross-cloud audit exports — classic enterprise platform expansion ahead of renewal.",
      [
        {
          product: "Compliance & Audit Module",
          why: "FedRAMP and unified audit export requests indicate governance at scale.",
          confidence: 0.94,
          estimatedArr: 75000,
        },
        {
          product: "Identity Security Platform",
          why: "Multi-BU SCIM provisioning signals identity as a primary expansion vector.",
          confidence: 0.91,
          estimatedArr: 65000,
        },
        {
          product: "Enterprise Platform",
          why: "4500+ endpoints and multi-cloud complexity warrant enterprise licensing.",
          confidence: 0.89,
          estimatedArr: 45000,
        },
      ],
      [
        {
          id: "multi_cloud",
          title: "Multi-Cloud at Scale",
          evidence: ["AWS, Azure, GCP", "120 Kubernetes clusters"],
          conclusion: "Requires unified cloud security posture management.",
        },
        {
          id: "buying_intent",
          title: "Enterprise Buying Intent",
          evidence: ["SCIM for 3 business units", "FedRAMP documentation request"],
          conclusion: "Active enterprise procurement signals.",
        },
      ],
      "Sarah",
      "Stripe"
    ),
  },
  {
    name: "Datadog",
    domain: "datadoghq.com",
    slug: "datadog",
    plan: "Enterprise",
    contractValue: 310000,
    renewalDate: "2026-08-22",
    accountOwner: "James",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Container Security"],
    phase: "enterprise_shift",
    latestScore: 88,
    telemetry: telemetry("Datadog", {
      plan: "Enterprise",
      k8s: 95,
      workstations: 3200,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: {
      tickets: [
        "Container runtime protection for 8k workloads",
        "Need SOC2 Type II report integration",
      ],
    },
    features: { rbac: 1450, policyGroups: 320, auditLogs: 620, cloudPolicies: 98 },
    opportunity: opp(
      88,
      142000,
      "Datadog's container footprint has exploded to 7,600+ workloads with direct asks for runtime protection and SOC2 integration — strong upsell into Container Security and Compliance modules.",
      [
        {
          product: "Container Security",
          why: "8k+ container workloads and explicit runtime protection request.",
          confidence: 0.93,
          estimatedArr: 68000,
        },
        {
          product: "Compliance & Audit Module",
          why: "SOC2 Type II integration request signals compliance maturity.",
          confidence: 0.87,
          estimatedArr: 42000,
        },
        {
          product: "Cloud Security Suite",
          why: "Multi-cloud telemetry vendor needs unified CSPM across estates.",
          confidence: 0.85,
          estimatedArr: 32000,
        },
      ],
      [
        {
          id: "kubernetes",
          title: "Container Scale",
          evidence: ["95 K8s clusters", "7,600+ container workloads"],
          conclusion: "Container-native security is the primary gap.",
        },
      ],
      "James",
      "Datadog"
    ),
  },
  {
    name: "Figma",
    domain: "figma.com",
    slug: "figma",
    plan: "Business",
    contractValue: 96000,
    renewalDate: "2026-10-03",
    accountOwner: "Sarah",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "enterprise_shift",
    latestScore: 85,
    telemetry: telemetry("Figma", {
      plan: "Business",
      k8s: 42,
      workstations: 1800,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: {
      tickets: ["SAML SSO for design partners", "Audit logs for admin actions"],
    },
    features: { rbac: 520, policyGroups: 95, auditLogs: 210, cloudPolicies: 28 },
    opportunity: opp(
      85,
      98000,
      "Figma is expanding enterprise SSO and admin audit requirements while doubling cloud-native infrastructure — identity and compliance upsell window is open.",
      [
        {
          product: "Identity Security Platform",
          why: "SAML SSO rollout for external design partners.",
          confidence: 0.9,
          estimatedArr: 38000,
        },
        {
          product: "Compliance & Audit Module",
          why: "Admin audit log requests from security team.",
          confidence: 0.86,
          estimatedArr: 35000,
        },
        {
          product: "Cloud Security Suite",
          why: "42 K8s clusters with growing multi-cloud footprint.",
          confidence: 0.82,
          estimatedArr: 25000,
        },
      ],
      [
        {
          id: "identity",
          title: "Identity Maturity",
          evidence: ["Okta + Azure AD", "SAML for design partners"],
          conclusion: "Identity expansion is the leading indicator.",
        },
      ],
      "Sarah",
      "Figma"
    ),
  },
  {
    name: "Rippling",
    domain: "rippling.com",
    slug: "rippling",
    plan: "Business",
    contractValue: 78000,
    renewalDate: "2026-11-08",
    accountOwner: "Priya",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Email Security"],
    phase: "enterprise_shift",
    latestScore: 81,
    telemetry: telemetry("Rippling", {
      plan: "Business",
      k8s: 38,
      workstations: 1400,
      cloud: true,
      identity: true,
      containers: false,
      rbac: true,
    }),
    support: {
      tickets: [
        "HRIS integration needs device compliance reporting",
        "Multi-entity management for international offices",
      ],
    },
    features: { rbac: 380, policyGroups: 72, auditLogs: 165, cloudPolicies: 22 },
    opportunity: opp(
      81,
      87000,
      "Rippling's international entity expansion and HRIS compliance reporting requests point to enterprise governance needs beyond current endpoint coverage.",
      [
        {
          product: "Compliance & Audit Module",
          why: "Device compliance reporting tied to HRIS workflows.",
          confidence: 0.88,
          estimatedArr: 40000,
        },
        {
          product: "Enterprise Platform",
          why: "Multi-entity international management requires enterprise tier.",
          confidence: 0.84,
          estimatedArr: 47000,
        },
      ],
      [
        {
          id: "governance",
          title: "Governance Maturity",
          evidence: ["Multi-entity management request", "HRIS compliance reporting"],
          conclusion: "Moving from SMB to enterprise governance model.",
        },
      ],
      "Priya",
      "Rippling"
    ),
  },
  {
    name: "NovaHealth",
    domain: "novahealth.com",
    slug: "novahealth",
    plan: MID_CUSTOMER.plan,
    contractValue: MID_CUSTOMER.contractValue,
    renewalDate: MID_CUSTOMER.renewalDate,
    accountOwner: MID_CUSTOMER.accountOwner,
    accountOwnerEmail: MID_CUSTOMER.accountOwnerEmail,
    productsOwned: MID_CUSTOMER.productsOwned,
    phase: "enterprise_shift",
    latestScore: 78,
    telemetry: MID_CUSTOMER.telemetry,
    support: MID_CUSTOMER.support,
    features: MID_CUSTOMER.features,
    opportunity: opp(
      78,
      72000,
      "NovaHealth operates in regulated healthcare with HIPAA compliance requests, Okta identity stack, and growing cloud workloads — compliance and identity modules are natural expansion paths.",
      [
        {
          product: "Compliance & Audit Module",
          why: "HIPAA compliance report request from security team.",
          confidence: 0.91,
          estimatedArr: 42000,
        },
        {
          product: "Identity Security Platform",
          why: "Okta deployment with RBAC adoption at 120 policies.",
          confidence: 0.85,
          estimatedArr: 30000,
        },
      ],
      [
        {
          id: "compliance",
          title: "Regulatory Pressure",
          evidence: ["HIPAA compliance report request"],
          conclusion: "Healthcare vertical demands audit-grade controls.",
        },
      ],
      "Sarah",
      "NovaHealth"
    ),
  },
  {
    name: "Deel",
    domain: "deel.com",
    slug: "deel",
    plan: "Business",
    contractValue: 67000,
    renewalDate: "2027-01-14",
    accountOwner: "Alex",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "enterprise_shift",
    latestScore: 74,
    telemetry: telemetry("Deel", {
      plan: "Business",
      k8s: 28,
      workstations: 1100,
      cloud: true,
      identity: true,
      containers: true,
      rbac: false,
    }),
    support: {
      tickets: ["Global device policy for 80+ countries", "Contractor vs FTE access tiers"],
    },
    features: { rbac: 85, policyGroups: 12, auditLogs: 45, cloudPolicies: 18 },
    opportunity: opp(
      74,
      65000,
      "Deel needs global device policies across 80+ countries with differentiated contractor access — enterprise platform and identity upsell opportunity before Q1 renewal.",
      [
        {
          product: "Enterprise Platform",
          why: "Global device policy across 80+ countries requires enterprise controls.",
          confidence: 0.86,
          estimatedArr: 38000,
        },
        {
          product: "Identity Security Platform",
          why: "Contractor vs FTE access tier separation request.",
          confidence: 0.83,
          estimatedArr: 27000,
        },
      ],
      [
        {
          id: "global",
          title: "Global Workforce Complexity",
          evidence: ["80+ country device policy", "Contractor access tiers"],
          conclusion: "Workforce model drives enterprise security needs.",
        },
      ],
      "Alex",
      "Deel",
      false
    ),
  },
  {
    name: "Notion",
    domain: "notion.so",
    slug: "notion",
    plan: "Business",
    contractValue: 54000,
    renewalDate: "2026-12-01",
    accountOwner: "Mike",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Notion", {
      plan: "Business",
      k8s: 22,
      workstations: 900,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Question about API rate limits for security integrations"] },
    features: { rbac: 210, policyGroups: 35, auditLogs: 78, cloudPolicies: 14 },
  },
  {
    name: "Linear",
    domain: "linear.app",
    slug: "linear",
    plan: "Business",
    contractValue: 38000,
    renewalDate: "2027-02-28",
    accountOwner: "James",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Linear", {
      plan: "Business",
      k8s: 14,
      workstations: 420,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Mac agent deployment via MDM"] },
    features: { rbac: 95, policyGroups: 18, auditLogs: 42, cloudPolicies: 8 },
  },
  {
    name: "Vercel",
    domain: "vercel.com",
    slug: "vercel",
    plan: "Business",
    contractValue: 62000,
    renewalDate: "2026-09-30",
    accountOwner: "Priya",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Cloud Security Suite"],
    phase: "baseline",
    telemetry: telemetry("Vercel", {
      plan: "Business",
      k8s: 55,
      workstations: 680,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Edge function security scanning integration"] },
    features: { rbac: 175, policyGroups: 40, auditLogs: 88, cloudPolicies: 32 },
  },
  {
    name: "Ramp",
    domain: "ramp.com",
    slug: "ramp",
    plan: "Business",
    contractValue: 48000,
    renewalDate: "2026-10-18",
    accountOwner: "Sarah",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Email Security"],
    phase: "baseline",
    telemetry: telemetry("Ramp", {
      plan: "Business",
      k8s: 18,
      workstations: 750,
      cloud: true,
      identity: true,
      containers: false,
      rbac: true,
    }),
    support: { tickets: ["PCI scope question for finance endpoints"] },
    features: { rbac: 130, policyGroups: 22, auditLogs: 55, cloudPolicies: 10 },
  },
  {
    name: "Plaid",
    domain: "plaid.com",
    slug: "plaid",
    plan: "Enterprise",
    contractValue: 145000,
    renewalDate: "2026-07-20",
    accountOwner: "James",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Cloud Security Suite", "Compliance & Audit"],
    phase: "baseline",
    latestScore: 68,
    telemetry: telemetry("Plaid", {
      plan: "Enterprise",
      k8s: 48,
      workstations: 1600,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Annual penetration test coordination"] },
    features: { rbac: 890, policyGroups: 180, auditLogs: 340, cloudPolicies: 62 },
  },
  {
    name: "Brex",
    domain: "brex.com",
    slug: "brex",
    plan: "Business",
    contractValue: 72000,
    renewalDate: "2026-11-25",
    accountOwner: "Alex",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Brex", {
      plan: "Business",
      k8s: 24,
      workstations: 980,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Offboarding automation for terminated employees"] },
    features: { rbac: 240, policyGroups: 45, auditLogs: 92, cloudPolicies: 16 },
  },
  {
    name: "Airtable",
    domain: "airtable.com",
    slug: "airtable",
    plan: "Business",
    contractValue: 56000,
    renewalDate: "2027-04-10",
    accountOwner: "Mike",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Airtable", {
      plan: "Business",
      k8s: 16,
      workstations: 820,
      cloud: true,
      identity: false,
      containers: false,
      rbac: false,
    }),
    support: { tickets: ["Guest access policy for external collaborators"] },
    features: { rbac: 45, policyGroups: 5, auditLogs: 18, cloudPolicies: 4 },
  },
  {
    name: "Mercury",
    domain: "mercury.com",
    slug: "mercury",
    plan: "Starter",
    contractValue: 18000,
    renewalDate: "2027-06-01",
    accountOwner: "Priya",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Mercury", {
      plan: "Starter",
      k8s: 4,
      workstations: 180,
      cloud: true,
      identity: false,
      containers: false,
      rbac: false,
    }),
    support: { tickets: ["How to add contractors temporarily"] },
    features: { rbac: 8, policyGroups: 0, auditLogs: 3, cloudPolicies: 0 },
  },
  {
    name: "Lattice",
    domain: "lattice.com",
    slug: "lattice",
    plan: "Business",
    contractValue: 44000,
    renewalDate: "2026-12-15",
    accountOwner: "Sarah",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Email Security"],
    phase: "baseline",
    telemetry: telemetry("Lattice", {
      plan: "Business",
      k8s: 12,
      workstations: 520,
      cloud: true,
      identity: true,
      containers: false,
      rbac: true,
    }),
    support: { tickets: ["Slack alert integration for policy violations"] },
    features: { rbac: 88, policyGroups: 14, auditLogs: 36, cloudPolicies: 6 },
  },
  {
    name: "Webflow",
    domain: "webflow.com",
    slug: "webflow",
    plan: "Business",
    contractValue: 52000,
    renewalDate: "2027-03-22",
    accountOwner: "James",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection"],
    phase: "baseline",
    telemetry: telemetry("Webflow", {
      plan: "Business",
      k8s: 20,
      workstations: 640,
      cloud: true,
      identity: true,
      containers: true,
      rbac: false,
    }),
    support: { tickets: ["CDN edge security vs endpoint overlap"] },
    features: { rbac: 62, policyGroups: 8, auditLogs: 28, cloudPolicies: 11 },
  },
  {
    name: "Monday.com",
    domain: "monday.com",
    slug: "monday",
    plan: "Enterprise",
    contractValue: 128000,
    renewalDate: "2026-08-05",
    accountOwner: "Priya",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Cloud Security Suite"],
    phase: "baseline",
    telemetry: telemetry("Monday.com", {
      plan: "Enterprise",
      k8s: 36,
      workstations: 2100,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["Regional data residency for EU tenants"] },
    features: { rbac: 720, policyGroups: 140, auditLogs: 280, cloudPolicies: 48 },
  },
  {
    name: "Anthropic",
    domain: "anthropic.com",
    slug: "anthropic",
    plan: "Enterprise",
    contractValue: 195000,
    renewalDate: "2026-09-01",
    accountOwner: "Alex",
    accountOwnerEmail: OWNER_EMAIL,
    productsOwned: ["Endpoint Protection", "Cloud Security Suite", "Container Security"],
    phase: "baseline",
    telemetry: telemetry("Anthropic", {
      plan: "Enterprise",
      k8s: 72,
      workstations: 2800,
      cloud: true,
      identity: true,
      containers: true,
      rbac: true,
    }),
    support: { tickets: ["GPU cluster isolation policy review"] },
    features: { rbac: 1100, policyGroups: 220, auditLogs: 450, cloudPolicies: 88 },
  },
  {
    name: "Pixel Labs",
    domain: "pixellabs.io",
    slug: "pixel-labs",
    plan: QUIET_CUSTOMER.plan,
    contractValue: QUIET_CUSTOMER.contractValue,
    renewalDate: QUIET_CUSTOMER.renewalDate,
    accountOwner: QUIET_CUSTOMER.accountOwner,
    accountOwnerEmail: QUIET_CUSTOMER.accountOwnerEmail,
    productsOwned: QUIET_CUSTOMER.productsOwned,
    phase: "baseline",
    telemetry: QUIET_CUSTOMER.telemetry,
    support: QUIET_CUSTOMER.support,
    features: QUIET_CUSTOMER.features,
  },
];

export const PORTFOLIO_STATS = {
  totalAccounts: PORTFOLIO_ACCOUNTS.length,
  withOpportunities: PORTFOLIO_ACCOUNTS.filter((a) => a.opportunity).length,
  monitoredOnly: PORTFOLIO_ACCOUNTS.filter((a) => !a.opportunity && !a.isHero).length,
};
