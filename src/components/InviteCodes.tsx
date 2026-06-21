import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';

// Same backend the rest of the dashboard hits; overridable for pointing at
// Cloud Run instead of a local backend.
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || '';

interface InviteCode {
  code: string;
  used: boolean;
  created_at: number | null;
  used_at: number | null;
  tenant_email: string | null;
}

const fetchCodes = async (): Promise<InviteCode[]> => {
  const res = await fetch(`${API_BASE}/api/admin/demo-codes`, { headers: { 'x-api-key': ADMIN_KEY } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).codes ?? [];
};

export function InviteCodes() {
  const qc = useQueryClient();
  const [copied, setCopied] = useState<string | null>(null);

  const { data: codes = [], error, isLoading } = useQuery({
    queryKey: ['demo-codes'],
    queryFn: fetchCodes,
    refetchOnWindowFocus: false,
  });

  const generate = useMutation({
    mutationFn: async (count: number) => {
      const res = await fetch(`${API_BASE}/api/admin/demo-codes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': ADMIN_KEY },
        body: JSON.stringify({ count }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['demo-codes'] }),
  });

  const copy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied((c) => (c === code ? null : c)), 1500);
  };

  const unusedCount = codes.filter((c) => !c.used).length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Demo Invite Codes</CardTitle>
          <CardDescription>
            {unusedCount} available · single-use, each opens an isolated demo workspace
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => generate.mutate(1)} disabled={generate.isPending}>
            + 1
          </Button>
          <Button size="sm" onClick={() => generate.mutate(5)} disabled={generate.isPending}>
            {generate.isPending ? 'Generating…' : 'Generate 5'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!ADMIN_KEY && (
          <p className="text-sm text-destructive mb-3">
            VITE_ADMIN_KEY not set — add it to <code>.env.local</code> to manage codes.
          </p>
        )}
        {error && <p className="text-sm text-destructive mb-3">Failed to load codes: {(error as Error).message}</p>}
        {generate.error && (
          <p className="text-sm text-destructive mb-3">Generate failed: {(generate.error as Error).message}</p>
        )}
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Redeemed by</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {codes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No codes yet — generate some.
                  </TableCell>
                </TableRow>
              )}
              {codes.map((c) => (
                <TableRow key={c.code}>
                  <TableCell className="font-mono tracking-widest">{c.code}</TableCell>
                  <TableCell>
                    <Badge variant={c.used ? 'secondary' : 'default'}>{c.used ? 'Used' : 'Available'}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.tenant_email ?? '—'}</TableCell>
                  <TableCell className="text-right">
                    {!c.used && (
                      <Button variant="ghost" size="sm" onClick={() => copy(c.code)}>
                        {copied === c.code ? 'Copied' : 'Copy'}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
