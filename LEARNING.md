# SignalFlow — Learning Guide (Phases 0–4)

This doc explains **what each piece does** as you run the project for the first time.

---

## Backend language: TypeScript on Convex (no Python)

| Question | Answer |
|----------|--------|
| Is the whole backend TypeScript? | **Yes** — everything in `convex/` is `.ts` |
| Is there Python? | **No** |
| Where does it run? | Convex cloud (serverless) |
| Frontend language? | **JavaScript** — everything in `src/` is `.jsx` |

### Build / run commands

```powershell
# Terminal 1 — backend (TypeScript functions → Convex cloud)
npx convex dev

# Terminal 2 — frontend (Vite dev server)
npm run dev

# Production frontend only
npm run build          # → dist/

# Production backend deploy
npx convex deploy
```

`npx convex dev` does **not** compile to a binary you ship — it syncs TypeScript functions to Convex and typechecks them in the cloud.

---

## Phase 0 — Scaffold (what we installed)

| Package | Why |
|---------|-----|
| `vite` + `react` | Fast frontend dev server + UI |
| `react-router-dom` | Pages: `/` inbox, `/customers/:slug` detail |
| `tailwindcss@3.4` | Utility CSS (v4 skipped — shadcn compatibility) |
| `convex` | Backend database + API + realtime |
| `@convex-dev/workflow` | **Tier 2** durable multi-step agent pipeline |
| `openai` | Reasoning agent (structured JSON output) |
| `orangeslice` | External company enrichment |
| shadcn-style UI | `radix` + `cva` + `tailwind-merge` |

**Key files:**
- `vite.config.js` — `@/` alias → `src/`
- `convex/convex.config.ts` — registers Workflow component
- `convex/workflowManager.ts` — creates the workflow engine instance

---

## Phase 1 — Schema + mock evidence

**File:** `convex/schema.ts`

Defines tables (Convex = document database):
- `customers` — Canva, Pixel Labs, NovaHealth
- `telemetrySnapshots` — before/after infrastructure JSON
- `supportTickets`, `featureAdoption` — mock Zendesk + analytics
- `enrichments` — Orange Slice results
- `opportunities` — AI output (score, signals, products, email)
- `agentRuns` — step log for demo timeline

**File:** `convex/mock/canva.ts`

Static JSON for the demo story:
- **Before:** AWS only, 12 K8s clusters, small asset count
- **After:** AWS+Azure, 84 K8s clusters, SAML/SCIM tickets

**File:** `convex/seed.ts`

`seedDemo` mutation wipes tables and inserts baseline data.

---

## Phase 2 — Convex Workflow (Tier 2 orchestrator)

**File:** `convex/pipeline/workflow.ts`

This is the **AI Growth Engineer loop** — not LangChain:

```
Step 1: collect evidence (query)
Step 2: Orange Slice enrich (action)
Step 3: OpenAI reason (action)
Step 4: create opportunity (mutation)
Step 5: Slack notify (action, optional)
```

Each `step.run*` is **journaled**. If the server restarts mid-demo, Convex resumes from the last completed step.

**File:** `convex/simulate.ts`

`simulateEnterpriseShift` mutation:
1. Writes Canva "after" telemetry + support tickets
2. Calls `start()` to launch the workflow

---

## Phase 3 — Orange Slice + OpenAI

**File:** `convex/pipeline/enrich.ts` (action, `"use node"`)

- Runs in Node.js (can call npm packages + fetch)
- Tries real Orange Slice SDK with `Promise.all` parallel SQL
- Falls back to mock if no `ORANGE_SLICE_API_KEY`

**File:** `convex/pipeline/reason.ts` (action)

- Sends all 6 evidence folders to OpenAI with a JSON schema
- Returns: score, maturity signals, product recs, email draft
- Falls back to deterministic mock if no `OPENAI_API_KEY`

**Why actions vs mutations?**
- **Mutations** = fast DB reads/writes, no network
- **Actions** = can call OpenAI, Orange Slice, Slack (external APIs)

---

## Phase 4 — Frontend

**Realtime pattern:**
```jsx
const customers = useQuery(api.customers.list)
```

Convex opens a WebSocket. When the workflow creates an opportunity, the inbox **updates instantly** — no refresh.

| Route | Purpose |
|-------|---------|
| `/` | Opportunity inbox + seed/simulate buttons |
| `/customers/canva` | Evidence tabs + agent timeline + recommendation |

**Components:**
- `AgentTimeline` — reads `agentRuns` table
- `EvidenceFolders` — 6 tabs (telemetry, CRM, support, analytics, billing, Orange Slice)
- `OpportunityCard` — score + ARR + product badges

---

## Your first run (do this now)

```powershell
cd c:\Users\adity\ychacks\signalflow

# Terminal 1
npx convex dev
# → log in, create project, wait for "Convex functions ready"

# Terminal 2
npm run dev
```

Then in the browser:
1. **Seed Demo Data**
2. **Simulate Canva Shift**
3. Watch timeline → opportunity card appears (~10–30s)

Optional keys:
```powershell
npx convex env set OPENAI_API_KEY sk-...
npx convex env set ORANGE_SLICE_API_KEY ...
```

---

## Phase 5+ (not built yet)

- Aceternity UI animations
- 21st.dev component polish
- Phase 6: Convex Agent chat interface (T3)
