# StudCast — AI Gateway Dashboard

An internal monitoring dashboard for the **StudCast / Lone Ranger Estimator** platform. Gives operators a clear view of every AI interaction the platform processes — SMS jobs, voice uploads, and web UI submissions — along with token spend, latency, and success/failure status across all contractor tenants.

## What It Shows

StudCast's backend logs every interaction (inbound SMS, audio upload, or typed job description) to a `Ai_Interactions` Firestore collection the moment it's processed. This dashboard reads that collection and surfaces:

- **KPI cards** — total interaction count, average processing latency, cumulative LLM cost in USD
- **Activity chart** — daily interaction volume over the last 7 days
- **Global interaction log** — paginated table of every logged call/SMS/text: timestamp, caller ID, source channel, status, transcript, token count, and cost per interaction

Data is loaded on demand. Open the dashboard, click **Refresh** whenever you want a fresh snapshot. No background polling, no persistent connections — each refresh is exactly 2 Firestore reads regardless of how many interactions are stored.

## Architecture

```
StudCast Backend (Cloud Run)
  ├── POST /api/webhook          ← inbound SMS from Twilio
  ├── POST /api/process          ← voice audio upload
  └── POST /api/process-text     ← web UI text input
          │
          └── logInteraction() → Firestore: Ai_Interactions/{docId}

Gateway Dashboard (local)
  └── Refresh button
        ├── GET /api/metrics      → KPI totals + 7-day activity
        └── GET /api/interactions → last 50 interaction records
```

The dashboard talks directly to the StudCast Express backend on `localhost:8080`. It is a local-only tool — not deployed — so no auth is needed and no data is exposed publicly.

## Tech Stack

- **React 19 + Vite + TypeScript**
- **Tailwind CSS + shadcn/ui** — component primitives
- **Recharts** — activity chart
- **TanStack Query** — fetch lifecycle and loading states

## Quick Start

Requires the StudCast backend running locally on port `8080`.

```bash
npm install
npm run dev
```

Opens at **`http://localhost:5173`**.

## Cost Model

Each manual refresh hits two endpoints on the backend, each of which reads Firestore:

| Endpoint | Firestore reads |
|---|---|
| `GET /api/metrics` | Full `Ai_Interactions` collection scan |
| `GET /api/interactions` | 50 documents (limited query) |

The free Firestore tier is 50,000 reads/day. At typical usage (opening the dashboard a few times a day and clicking Refresh a handful of times each session), you will not approach that limit.

> **Note:** `/api/metrics` does a full collection scan on every call. If the `Ai_Interactions` collection grows very large (10K+ docs), consider migrating that endpoint to Firestore aggregation queries (`count()`, `sum()`) to cap it at 1 read per metric regardless of collection size.
