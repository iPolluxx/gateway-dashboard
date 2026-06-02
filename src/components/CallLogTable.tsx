import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { CallRecord } from "@/data/mockData";

export function CallLogTable({ calls }: { calls: CallRecord[] }) {
  const [selectedTranscript, setSelectedTranscript] = useState<string | null>(null);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
    }).format(d);
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Log ID</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Ingestion Source</TableHead>
              <TableHead>Payload Type</TableHead>
              <TableHead>Processing Speed</TableHead>
              <TableHead>Compute Cost</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {calls.map((call) => (
              <TableRow key={call.id}>
                <TableCell className="font-mono text-xs max-w-[120px] truncate" title={call.id}>
                  {call.id}
                </TableCell>
                <TableCell className="font-medium whitespace-nowrap">{formatDate(call.date)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {call.source || 'web-ui'}
                  </Badge>
                </TableCell>
                <TableCell className="capitalize">{call.inputType || 'text'}</TableCell>
                <TableCell>{call.latencyMs ? `${call.latencyMs}ms` : formatDuration(call.durationSeconds)}</TableCell>
                <TableCell>
                  {typeof call.cost === 'number' ? `$${call.cost.toFixed(6)}` : '$0.000000'}
                </TableCell>
                <TableCell>
                  <Badge variant={call.status === "Completed" ? "default" : "destructive"}>
                    {call.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => setSelectedTranscript(call.transcript)}>
                    Audit Interaction
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedTranscript} onOpenChange={(open: boolean) => !open && setSelectedTranscript(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Interaction Transcript</DialogTitle>
            <DialogDescription>
              Review the conversation transcript and raw payload content.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 bg-muted rounded-md max-h-[60vh] overflow-y-auto whitespace-pre-wrap font-mono text-sm">
            {selectedTranscript}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
