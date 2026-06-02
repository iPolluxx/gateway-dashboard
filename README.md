# Omnichannel AI Gateway Dashboard

An enterprise-grade, high-performance real-time analytics dashboard designed for monitoring, governance, and auditing of multi-modal AI interactions. This system connects to an omnichannel telecommunications and text gateway that translates unstructured voice calls and SMS transcripts into deterministic, structured construction ledgers.

## The Pitch

Deploying autonomous AI agents in production requires strict cost governance and real-time latency monitoring to prevent runaway API billing and degraded user experiences. To solve this, I architected a centralized, serverless AI Gateway using Google Cloud Run and Twilio, paired with a custom React/Vite dashboard that streams live telemetry via Server-Sent Events (SSE). This decoupled architecture dropped cloud database read costs to near-zero while providing stakeholders with instant, omnichannel visibility into token spend, processing latency, and global interaction logs.

## System Architecture

The application is built on a highly decoupled, event-driven architecture designed to minimize operating costs while providing real-time data synchronization.

```mermaid
graph LR
    subgraph Client [Frontend Workspace]
        A[React 19 Dashboard]
    end
    subgraph Server [Backend Workspace]
        B[Node.js / Express API]
    end
    subgraph Storage [Cloud Infrastructure]
        C[(Firestore Database)]
    end

    A -->|1. EventSource SSE Connection| B
    B -->|2. Real-time Subscription| C
    C -->|3. Snapshot Updates| B
    B -->|4. Push Events| A
```

### Key Architectural Highlights:
* **Decoupled Topology:** Built as a standalone dashboard repository separate from the core telecom gateway backend, allowing for isolated deployments and independent scalability.
* **Server-Sent Events (SSE):** Rather than using resource-intensive HTTP polling, the frontend establishes a long-lived, unidirectional connection to the backend (`GET /api/interactions/stream`) using the browser's native `EventSource` API.
* **Zero-Polling Firestore Integration:** The backend attaches a single `onSnapshot` listener to the `Ai_Interactions` Firestore collection. As new multi-modal inputs are processed, updates are instantly pushed down the open SSE stream to the client.
* **Leak-Free Connection Lifecycle:** When the dashboard tab is closed or unmounted, the connection terminates; the backend handles this disconnect event (`req.on('close')`) by invoking the Firestore unsubscribe function immediately, ensuring zero orphaned listeners and avoiding runaway database read fees.

## Tech Stack

* **Frontend Framework:** React 19 + Vite (instantly compiled, minimal local memory overhead)
* **Language:** TypeScript (strict static typing and compile-time safety)
* **Styling & UI:** Tailwind CSS + shadcn/ui (highly reusable, accessible design primitives)
* **Data Visualization:** Recharts (responsive, hardware-accelerated SVG analytics)
* **State & Query Management:** TanStack Query / React Query (cache governance and client state synchronization)
* **Real-time Engine:** Native HTML5 Server-Sent Events (SSE)
* **Backend Stack (Reference):** Node.js, Express, Google Cloud Firestore, Twilio Voice/SMS API, Gemini 1.5 Flash (via `@google/genai` SDK), Google Cloud Run

## Quick Start

Follow these steps to run the dashboard locally:

### Prerequisites
Make sure you have Node.js (v18+) and npm installed on your machine.

### Installation
1. Navigate to the `gateway-dashboard` directory:
   ```bash
   cd gateway-dashboard
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```

### Running Locally
To launch the Vite development server locally on port `5174`:
```bash
npm run dev -- --port 5174
```
Once started, open your browser and navigate to **`http://localhost:5174`**.

### Building for Production
To compile the TypeScript project and generate the optimized production assets:
```bash
npm run build
```
The output will be written to the `dist/` directory, ready to be deployed to static hosting solutions (such as Firebase Hosting).
