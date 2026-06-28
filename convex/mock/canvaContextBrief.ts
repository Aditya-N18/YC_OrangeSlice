/** Source text for Canva account brief — mirrored in docs/customer-context/canva-account-brief.md */
export const CANVA_ACCOUNT_BRIEF = `# Account Brief — Canva

**Document type:** Customer context (account brief)
**Product:** SignalFlow monitors cybersecurity SaaS customers for expansion revenue
**Last updated:** June 2026
**Account owner (AE):** Sarah
**Customer domain:** canva.com

---

## Who they are

Canva is a global visual design platform used by individuals, teams, and enterprises. They are SignalFlow's **hero demo account** — the live account used to run the full AI Growth Engineer pipeline (evidence → Orange Slice → OpenAI → opportunity → CRM sync).

Canva is mid-market on paper (Business plan, ~$85k ARR) but behaves like an enterprise buyer: rapid infrastructure growth, security team expansion, and explicit requests for SAML, SCIM, and audit capabilities.

---

## Current relationship with us

| Field | Value |
|-------|-------|
| Plan | Business |
| Annual contract value | $85,000 |
| Products owned | Endpoint Protection only |
| Renewal date | October 12, 2026 |
| Last AE meeting | January 14, 2026 |
| Account owner | Sarah |
| Phase | Baseline → enterprise shift (simulate to trigger pipeline) |

**Expansion thesis:** Canva outgrew Endpoint Protection. Their telemetry, support tickets, and external signals all point to a unified Enterprise platform conversation before renewal.

---

## Key stakeholders (fictional demo personas)

- **Sarah (AE)** — owns the relationship; last touch was Q1 2026
- **Security leadership** — hiring aggressively (48+ security roles per Orange Slice signals)
- **Platform / infra team** — driving multi-cloud and Kubernetes scale
- **IT / identity team** — opened tickets for SAML and SCIM

---

## Infrastructure snapshot (before simulate)

- **Cloud:** AWS only
- **Identity:** Active Directory
- **Kubernetes:** 12 clusters
- **Assets:** ~1,520 total (workstations, servers, VMs, containers)
- **Security architecture:** Endpoints only — no cloud, container, identity, email, or SaaS coverage
- **Enterprise features:** No RBAC, audit logs, policy groups, or compliance reports in product usage

---

## What changes after "Simulate Canva Shift"

This is the demo trigger. Telemetry shifts to an enterprise profile:

- **Cloud:** AWS + Azure (multi-cloud)
- **Identity:** Okta + Azure AD
- **Kubernetes:** 84 clusters (7× growth)
- **Assets:** ~11,700 total
- **Security architecture:** Endpoints, cloud, containers, identity, SaaS — but **email security still off**
- **Enterprise feature adoption:** RBAC, audit logs, policy groups active; compliance reports still missing

---

## Support ticket signals (buying intent)

**Before shift:**
- "How do I add more users?"
- "Endpoint agent install failing on Mac"

**After shift (high intent):**
- "Need SAML support"
- "Can we enable SCIM?"
- "Need audit log exports"
- "Can multiple subsidiaries be managed?"

These tickets are the strongest **in-product buying intent** signal. The AI agent should weight them heavily.

---

## External growth signals (Orange Slice)

- Funding: Series D
- New CISO hired
- ~48 security-related open roles
- ~140 engineering hires
- New London engineering hub
- Recent acquisition in enterprise design tooling

Use these to support the narrative that Canva is maturing as an enterprise buyer — not as a substitute for product telemetry.

---

## Recommended upsell products (priority order)

1. **Cloud Security Suite** — multi-cloud + 84 K8s clusters need CSPM and runtime protection
2. **Identity Security Platform** — Okta/Azure AD + SAML/SCIM tickets
3. **Compliance & Audit Module** — audit export and governance requests
4. **Enterprise Platform** — bundle conversation ahead of October renewal

**Estimated incremental ARR opportunity:** $100k–$120k

---

## Outreach tone & constraints

- Lead with **observed infrastructure changes**, not generic pitch language
- Reference **specific ticket themes** (SAML, SCIM, audit exports)
- Tie urgency to **renewal in ~3 months** (from demo date)
- AE name to use in email draft: **Sarah**
- Do not claim products they already own (they only have Endpoint Protection today)

---

## What this document is for

This brief is **narrative context** for the AI reasoning agent. Structured evidence (telemetry, CRM fields, tickets) lives in Convex tables. This file adds relationship history, stakeholder framing, and expansion strategy that doesn't fit cleanly in JSON.

When uploaded to Convex File Storage and linked to the Canva customer record, the expansion workflow reads it during the **reason** step and includes it in the OpenAI prompt.
`;
