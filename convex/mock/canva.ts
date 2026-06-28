/** Mock evidence for the Canva hero customer — before vs after enterprise shift */

export const CANVA_BEFORE = {
  telemetry: {
    customer: "Canva",
    timestamp: "2026-06-01",
    cloudProviders: ["AWS"],
    identityProviders: ["Active Directory"],
    kubernetesClusters: 12,
    assetInventory: {
      workstations: 800,
      servers: 120,
      cloudVMs: 200,
      containers: 400,
    },
    securityArchitecture: {
      endpoints: true,
      cloud: false,
      containers: false,
      identity: false,
      email: false,
      saas: false,
    },
    enterpriseFeatures: {
      rbac: false,
      auditLogs: false,
      policyGroups: false,
      complianceReports: false,
    },
  },
  support: {
    tickets: ["How do I add more users?", "Endpoint agent install failing on Mac"],
  },
  features: {
    rbac: 12,
    policyGroups: 0,
    auditLogs: 5,
    cloudPolicies: 0,
  },
};

export const CANVA_AFTER = {
  telemetry: {
    customer: "Canva",
    timestamp: "2026-06-27",
    cloudProviders: ["AWS", "Azure"],
    identityProviders: ["Okta", "Azure AD"],
    kubernetesClusters: 84,
    assetInventory: {
      workstations: 2200,
      servers: 420,
      cloudVMs: 980,
      containers: 8100,
    },
    securityArchitecture: {
      endpoints: true,
      cloud: true,
      containers: true,
      identity: true,
      email: false,
      saas: true,
    },
    enterpriseFeatures: {
      rbac: true,
      auditLogs: true,
      policyGroups: true,
      complianceReports: false,
    },
  },
  support: {
    tickets: [
      "Need SAML support",
      "Can we enable SCIM?",
      "Need audit log exports",
      "Can multiple subsidiaries be managed?",
    ],
  },
  features: {
    rbac: 842,
    policyGroups: 183,
    auditLogs: 321,
    cloudPolicies: 45,
  },
};

export const CANVA_CRM = {
  plan: "Business",
  contractValue: 85000,
  renewalDate: "2026-10-12",
  accountOwner: "Sarah",
  accountOwnerEmail: "adityanagpal131@gmail.com",
  lastMeeting: "2026-01-14",
  productsOwned: ["Endpoint Protection"],
};

/** Fallback when Orange Slice API key is not set */
export const CANVA_MOCK_ENRICHMENT = {
  company: "Canva",
  domain: "canva.com",
  funding: "Series D",
  newCISO: true,
  securityHiring: 48,
  engineeringHiring: 140,
  openedNewOffice: true,
  recentNews: [
    "Canva expands enterprise security team",
    "Canva opens new London engineering hub",
  ],
  acquisition: "Acquired enterprise design tooling startup",
};

export const QUIET_CUSTOMER = {
  name: "Pixel Labs",
  domain: "pixellabs.io",
  slug: "pixel-labs",
  plan: "Starter",
  contractValue: 12000,
  renewalDate: "2027-03-01",
  accountOwner: "Mike",
  accountOwnerEmail: "adityanagpal131@gmail.com",
  productsOwned: ["Endpoint Protection"],
  telemetry: {
    customer: "Pixel Labs",
    timestamp: "2026-06-27",
    cloudProviders: ["AWS"],
    identityProviders: ["Google Workspace"],
    kubernetesClusters: 2,
    assetInventory: { workstations: 45, servers: 8, cloudVMs: 12, containers: 20 },
    securityArchitecture: {
      endpoints: true,
      cloud: false,
      containers: false,
      identity: false,
      email: false,
      saas: false,
    },
    enterpriseFeatures: {
      rbac: false,
      auditLogs: false,
      policyGroups: false,
      complianceReports: false,
    },
  },
  support: { tickets: ["Billing question about seat count"] },
  features: { rbac: 0, policyGroups: 0, auditLogs: 0, cloudPolicies: 0 },
};

export const MID_CUSTOMER = {
  name: "NovaHealth",
  domain: "novahealth.com",
  slug: "novahealth",
  plan: "Business",
  contractValue: 45000,
  renewalDate: "2026-11-20",
  accountOwner: "Sarah",
  accountOwnerEmail: "adityanagpal131@gmail.com",
  productsOwned: ["Endpoint Protection", "Email Security"],
  telemetry: {
    customer: "NovaHealth",
    timestamp: "2026-06-27",
    cloudProviders: ["AWS", "GCP"],
    identityProviders: ["Okta"],
    kubernetesClusters: 18,
    assetInventory: { workstations: 600, servers: 90, cloudVMs: 150, containers: 300 },
    securityArchitecture: {
      endpoints: true,
      cloud: true,
      containers: true,
      identity: true,
      email: true,
      saas: false,
    },
    enterpriseFeatures: {
      rbac: true,
      auditLogs: true,
      policyGroups: false,
      complianceReports: false,
    },
  },
  support: { tickets: ["HIPAA compliance report request"] },
  features: { rbac: 120, policyGroups: 20, auditLogs: 85, cloudPolicies: 12 },
};
