import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ActivityChart } from '@/components/ActivityChart';
import { CallLogTable } from '@/components/CallLogTable';
import { KpiCards } from '@/components/KpiCards';
import { InviteCodes } from '@/components/InviteCodes';
import type { CallRecord } from '@/data/mockData';

const queryClient = new QueryClient();

// Backend base URL — local backend by default, Cloud Run via VITE_API_BASE.
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

const fetchMetrics = async () => {
  const res = await fetch(`${API_BASE}/api/metrics`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
};

const fetchInteractions = async () => {
  const res = await fetch(`${API_BASE}/api/interactions`);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
};

const mapInteractionToCallRecord = (interaction: any): CallRecord => {
  let date = new Date().toISOString();
  if (interaction.date) {
    date = interaction.date;
  } else if (interaction.timestamp) {
    if (typeof interaction.timestamp === 'string') {
      date = interaction.timestamp;
    } else if (typeof interaction.timestamp === 'number') {
      date = new Date(interaction.timestamp).toISOString();
    } else if (typeof interaction.timestamp === 'object') {
      const secs = interaction.timestamp._seconds ?? interaction.timestamp.seconds;
      if (typeof secs === 'number') {
        date = new Date(secs * 1000).toISOString();
      }
    }
  }

  let durationSeconds = 0;
  if (typeof interaction.durationSeconds === 'number') {
    durationSeconds = interaction.durationSeconds;
  } else if (typeof interaction.processingTimeMs === 'number') {
    durationSeconds = Math.round(interaction.processingTimeMs / 1000);
  }

  let latencyMs = 0;
  if (typeof interaction.latencyMs === 'number') {
    latencyMs = interaction.latencyMs;
  } else if (typeof interaction.processingTimeMs === 'number') {
    latencyMs = interaction.processingTimeMs;
  }

  return {
    id: interaction.id || interaction.docId || String(Math.random()),
    date,
    callerId: interaction.callerId || 'unknown',
    durationSeconds,
    status: interaction.status === 'Completed' ? 'Completed' : 'Failed',
    transcript: interaction.transcript || '',
    llmTokens: interaction.llmTokens || 0,
    latencyMs,
    source: interaction.source,
    inputType: interaction.inputType,
    cost: interaction.cost,
  };
};

function Dashboard() {
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const {
    data: metrics,
    error: metricsError,
    isLoading: isMetricsLoading,
    refetch: refetchMetrics,
  } = useQuery({
    queryKey: ['metrics'],
    queryFn: fetchMetrics,
    refetchOnWindowFocus: false,
  });

  const {
    data: initialInteractions,
    error: interactionsError,
    isLoading: isInteractionsLoading,
    refetch: refetchInteractions,
  } = useQuery({
    queryKey: ['interactions'],
    queryFn: fetchInteractions,
    refetchOnWindowFocus: false,
  });

  const interactions: CallRecord[] = initialInteractions
    ? initialInteractions.map(mapInteractionToCallRecord)
    : [];

  useEffect(() => {
    if (!isMetricsLoading && !isInteractionsLoading && (metrics || initialInteractions)) {
      setLastRefreshed(new Date());
    }
  }, [metrics, initialInteractions, isMetricsLoading, isInteractionsLoading]);

  const handleRefresh = () => {
    refetchMetrics();
    refetchInteractions();
  };

  const isLoading = isMetricsLoading || isInteractionsLoading;
  const hasError = !!(metricsError || interactionsError);

  return (
    <div className="flex-1 space-y-6 p-8 pt-6 max-w-7xl mx-auto w-full text-left bg-background text-foreground">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Omnichannel AI Gateway</h1>
          <p className="text-muted-foreground">
            Performance analytics, token cost governance, and multi-modal stream auditing.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 pt-1">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg
              className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isLoading ? 'Refreshing…' : 'Refresh'}
          </button>
          {lastRefreshed && !isLoading && (
            <span className="text-xs text-muted-foreground">
              Last updated {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-lg font-medium text-muted-foreground">Loading dashboard data...</p>
        </div>
      )}

      {hasError && !isLoading && (
        <div className="p-6 border border-destructive/50 bg-destructive/10 rounded-lg text-center">
          <h3 className="text-lg font-bold text-destructive mb-2">Failed to Load Live Data</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Could not connect to the gateway API. Please make sure the backend server is running.
          </p>
          <div className="text-xs font-mono text-muted-foreground bg-background p-3 rounded border overflow-x-auto text-left max-w-xl mx-auto">
            {metricsError && <div>Metrics Error: {(metricsError as Error).message}</div>}
            {interactionsError && <div>Interactions Error: {(interactionsError as Error).message}</div>}
          </div>
        </div>
      )}

      {!isLoading && !hasError && (
        <>
          <KpiCards metrics={{
            totalCalls: metrics?.totalCalls ?? 0,
            averageLatencyMs: metrics?.averageLatencyMs ?? 0,
            totalLlmCostUsd: metrics?.totalLlmCostUsd ?? 0,
          }} />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <ActivityChart data={metrics?.activity ?? []} />
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-bold tracking-tight mb-4">Global Interaction Logs</h3>
            <CallLogTable calls={interactions} />
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-bold tracking-tight mb-4">Demo Access</h3>
            <InviteCodes />
          </div>
        </>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}

export default App;
