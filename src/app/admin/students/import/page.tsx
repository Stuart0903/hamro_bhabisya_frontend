'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUp, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

type ValidateResponse = {
  totalRows: number;
  validCount: number;
  errorCount: number;
  errors: string[];
  importToken: string;
};

type CommitResponse = {
  totalProcessed: number;
  createdCount: number;
  failedCount: number;
  credentials: { row: number; status: string; name: string; email?: string; initialPassword?: string; reason?: string }[];
};

export default function ImportStudentsPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [previewData, setPreviewData] = useState<ValidateResponse | null>(null);
  const [commitResult, setCommitResult] = useState<CommitResponse | null>(null);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setError('Please select a CSV file.');

    setIsLoading(true);
    setError(null);
    setPreviewData(null);
    setCommitResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/students/import/validate', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new ApiError(data.error?.code, data.error?.message);
      setPreviewData(data.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to parse CSV.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!previewData) return;
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiClient<CommitResponse>('/admin/students/import/commit', {
        method: 'POST',
        body: JSON.stringify({ importToken: previewData.importToken }),
      });
      setCommitResult(result);
      setPreviewData(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to commit import.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Navy Hero Band */}
      <div className="relative rounded-2xl bg-ink p-8 text-paper overflow-hidden">
        <div className="dot-grid absolute inset-0 opacity-50"></div>
        <div className="relative z-10">
          <h2 className="font-serif text-3xl font-bold mb-2">Bulk Student Import</h2>
          <p className="text-paper/80 text-sm max-w-xl">
            Upload a CSV file to validate and import multiple student accounts at once. The system will safely handle duplicates and report any errors.
          </p>
        </div>
      </div>

      {!commitResult ? (
        <Card className="border-rule shadow-sm">
          <CardHeader className="border-b border-rule">
            <CardTitle className="font-serif text-xl text-ink flex items-center gap-2">
              <FileText className="h-5 w-5 text-green" />
              Step 1: Upload CSV
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleValidate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="csv" className="uppercase text-xs tracking-wider text-slate font-mono">CSV File (Max 5MB)</Label>
                <Input id="csv" type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="border-rule" />
              </div>
              {error && <div className="flex items-center gap-2 text-sm text-red bg-red/5 p-3 rounded-md border border-red/20"><AlertTriangle className="h-4 w-4" /> {error}</div>}
              <Button type="submit" disabled={!file || isLoading} className="bg-ink hover:bg-ink/90 text-paper">
                {isLoading ? 'Validating...' : 'Upload & Validate'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {previewData && (
        <Card className="border-rule shadow-sm lift-hover">
          <CardHeader className="border-b border-rule">
            <CardTitle className="font-serif text-xl text-ink flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green" />
              Step 2: Preview & Confirm
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="border border-rule rounded-lg p-4 bg-paper">
                <div className="text-xs uppercase tracking-wider text-slate font-mono mb-1">Total Rows</div>
                <div className="font-mono text-3xl font-bold tabular-nums text-ink">{previewData.totalRows}</div>
              </div>
              <div className="border border-rule rounded-lg p-4 bg-green/5">
                <div className="text-xs uppercase tracking-wider text-green font-mono mb-1">Valid</div>
                <div className="font-mono text-3xl font-bold tabular-nums text-green">{previewData.validCount}</div>
              </div>
              <div className="border border-rule rounded-lg p-4 bg-red/5">
                <div className="text-xs uppercase tracking-wider text-red font-mono mb-1">Errors</div>
                <div className="font-mono text-3xl font-bold tabular-nums text-red">{previewData.errorCount}</div>
              </div>
            </div>

            {previewData.errors.length > 0 && (
              <div className="rounded-md bg-red/5 p-4 border border-red/20 max-h-40 overflow-y-auto">
                <h4 className="font-semibold text-red mb-2 text-sm">Rows to be skipped:</h4>
                <ul className="text-sm text-red/80 space-y-1 font-mono">
                  {previewData.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              </div>
            )}

            <div className="flex gap-4">
              <Button onClick={handleCommit} disabled={isLoading || previewData.validCount === 0} className="bg-green hover:bg-green/90 text-paper">
                {isLoading ? 'Importing...' : `Confirm Import (${previewData.validCount} students)`}
              </Button>
              <Button variant="outline" onClick={() => setPreviewData(null)} className="border-slate text-slate">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {commitResult && (
        <Card className="border-green shadow-sm">
          <CardHeader className="border-b border-green/20 bg-green/5">
            <CardTitle className="font-serif text-xl text-green flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Import Complete!
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="border border-rule rounded-lg p-4 bg-paper">
                <div className="text-xs uppercase tracking-wider text-slate font-mono mb-1">Processed</div>
                <div className="font-mono text-2xl font-bold tabular-nums text-ink">{commitResult.totalProcessed}</div>
              </div>
              <div className="border border-rule rounded-lg p-4 bg-green/5">
                <div className="text-xs uppercase tracking-wider text-green font-mono mb-1">Created</div>
                <div className="font-mono text-2xl font-bold tabular-nums text-green">{commitResult.createdCount}</div>
              </div>
              <div className="border border-rule rounded-lg p-4 bg-red/5">
                <div className="text-xs uppercase tracking-wider text-red font-mono mb-1">Failed</div>
                <div className="font-mono text-2xl font-bold tabular-nums text-red">{commitResult.failedCount}</div>
              </div>
            </div>

            <div className="rounded-md border border-rule max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-paper sticky top-0 border-b border-rule">
                  <tr>
                    <th className="p-3 text-left font-mono text-xs uppercase text-slate">Row</th>
                    <th className="p-3 text-left font-mono text-xs uppercase text-slate">Name</th>
                    <th className="p-3 text-left font-mono text-xs uppercase text-slate">Email</th>
                    <th className="p-3 text-left font-mono text-xs uppercase text-slate">Password</th>
                    <th className="p-3 text-left font-mono text-xs uppercase text-slate">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {commitResult.credentials.map((c, i) => (
                    <tr key={i} className="border-b border-rule">
                      <td className="p-3 font-mono text-slate">{c.row}</td>
                      <td className="p-3 font-medium text-ink">{c.name}</td>
                      <td className="p-3 text-slate font-mono text-xs">{c.email || '-'}</td>
                      <td className="p-3 font-mono text-xs text-ink">{c.initialPassword || '-'}</td>
                      <td className={`p-3 font-medium ${c.status === 'success' ? 'text-green' : 'text-red'}`}>
                        {c.status === 'success' ? 'Success' : `Failed: ${c.reason}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button onClick={() => router.push('/admin/students')} className="bg-ink hover:bg-ink/90 text-paper">Go to Student List</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}