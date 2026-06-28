# SignalFlow AI

AI Growth Engineer for cybersecurity expansion revenue — YC Hackathon build.

## Stack

| Layer | Tech | Language |
|-------|------|----------|
| Frontend | Vite + React + React Router + Tailwind 3.4 + shadcn | **JavaScript** (`.jsx`) |
| Backend | Convex + Workflow + Actions | **TypeScript** (`.ts` in `convex/`) |
| Reasoning | OpenAI (structured JSON) | — |
| Enrichment | Orange Slice SDK | — |

**No Python.** The entire backend runs on Convex's cloud as TypeScript functions.

## Quick start (two terminals)

### Terminal 1 — Convex backend

```powershell
cd signalflow
npx convex dev
```

First run: log in with GitHub, create a project. This:
- Deploys your `convex/` functions to the cloud
- Writes `VITE_CONVEX_URL` to `.env.local`
- Regenerates `convex/_generated/api` for the frontend

### Terminal 2 — Vite frontend

```powershell
cd signalflow
npm run dev
```

Open http://localhost:5173

### Demo flow

1. Click **Seed Demo Data** — loads Canva + 2 filler accounts
2. Click **Simulate Canva Shift** — triggers the durable workflow:
   - Collect evidence → Orange Slice → OpenAI → Create opportunity
3. Watch the **Agent Timeline** update in realtime
4. Open Canva detail for evidence folders + recommendations

## API keys — single `.env.local` file

All keys go in **`signalflow/.env.local`** (already gitignored):

```env
OPENAI_API_KEY=sk-...
ORANGE_SLICE_API_KEY=...
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

After saving, sync backend keys to Convex cloud:

```powershell
npm run env:sync
```

Convex automatically skips `VITE_*` and `CONVEX_*` vars — only API keys are uploaded.

Without keys, the app uses mock fallbacks so the demo still works.

## Build commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Frontend dev server (Vite) |
| `npm run dev:backend` | Same as `npx convex dev` |
| `npm run build` | Production frontend bundle → `dist/` |
| `npx convex deploy` | Deploy backend to production |

## Architecture

```
Evidence (mock) + Orange Slice (real)
        ↓
Convex Workflow (Tier 2 — durable steps)
        ↓
OpenAI reasoning → maturity signals + score
        ↓
Opportunity + Slack + realtime dashboard
```

See `convex/pipeline/workflow.ts` for the agent pipeline.
