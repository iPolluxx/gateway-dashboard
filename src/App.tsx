import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ActivityChart } from '@/components/ActivityChart';
import { CallLogTable } from '@/components/CallLogTable';
import { KpiCards } from '@/components/KpiCards';
import type { CallRecord } from '@/data/mockData';

const queryClient = new QueryClient();

const fetchMetrics = async () => {
  const res = await fetch('http://localhost:8080/api/metrics');
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

const fetchInteractions = async () => {
  const res = await fetch('http://localhost:8080/api/interactions');
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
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
  const [interactions, setInteractions] = useState<CallRecord[]>([]);

  const { data: metrics, error: metricsError, isLoading: isMetricsLoading } = useQuery({
    queryKey: ['metrics'],
    queryFn: fetchMetrics,
    refetchInterval: 5000,
  });

  const { data: initialInteractions, error: interactionsError, isLoading: isInteractionsLoading } = useQuery({
    queryKey: ['interactions'],
    queryFn: fetchInteractions,
  });

  useEffect(() => {
    if (initialInteractions) {
      setInteractions(initialInteractions.map(mapInteractionToCallRecord));
    }
  }, [initialInteractions]);

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:8080/api/interactions/stream');
    
    eventSource.onmessage = (event) => {
      try {
        const rawData = JSON.parse(event.data);
        if (Array.isArray(rawData)) {
          setInteractions(rawData.map(mapInteractionToCallRecord));
        }
      } catch (err) {
        console.error('Error parsing SSE:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource error:', err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const isLoading = isMetricsLoading || isInteractionsLoading;
  const hasError = !!(metricsError || interactionsError);

  return (
    <div className="flex-1 space-y-6 p-8 pt-6 max-w-7xl mx-auto w-full text-left bg-background text-foreground">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Omnichannel AI Gateway</h1>
        <p className="text-muted-foreground">
          Real-time performance analytics, token cost governance, and multi-modal stream auditing.
        </p>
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
