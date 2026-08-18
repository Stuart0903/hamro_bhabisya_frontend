'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
      setPreviewData(null); // Hide preview
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to commit import.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <h2 className="text-2xl font-bold">Import Students via CSV</h2>

      {!commitResult && (
        <Card>
          <CardHeader><CardTitle>Step 1: Upload CSV</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleValidate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="csv">CSV File (Max 5MB)</Label>
                <Input id="csv" type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" disabled={!file || isLoading}>
                {isLoading ? 'Validating...' : 'Upload & Validate'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {previewData && (
        <Card>
          <CardHeader><CardTitle>Step 2: Preview & Confirm</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-6 text-sm">
              <span>Total Rows: <strong>{previewData.totalRows}</strong></span>
              <span className="text-green-600">Valid: <strong>{previewData.validCount}</strong></span>
              <span className="text-red-600">Errors: <strong>{previewData.errorCount}</strong></span>
            </div>
            
            {previewData.errors.length > 0 && (
              <div className="rounded-md bg-red-50 p-4 border border-red-200 max-h-40 overflow-y-auto">
                <h4 className="font-semibold text-red-800 mb-2">Rows to be skipped:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {previewData.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              </div>
            )}

            <div className="flex gap-4">
              <Button onClick={handleCommit} disabled={isLoading || previewData.validCount === 0}>
                {isLoading ? 'Importing...' : `Confirm Import (${previewData.validCount} students)`}
              </Button>
              <Button variant="outline" onClick={() => setPreviewData(null)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {commitResult && (
        <Card className="border-green-500">
          <CardHeader><CardTitle className="text-green-800">Import Complete!</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-6 text-sm">
              <span>Processed: <strong>{commitResult.totalProcessed}</strong></span>
              <span className="text-green-600">Created: <strong>{commitResult.createdCount}</strong></span>
              <span className="text-red-600">Failed: <strong>{commitResult.failedCount}</strong></span>
            </div>

            <div className="rounded-md border max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="p-2 text-left">Row</th>
                    <th className="p-2 text-left">Name</th>
                    <th className="p-2 text-left">Email</th>
                    <th className="p-2 text-left">Initial Password</th>
                    <th className="p-2 text-left">Status / Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {commitResult.credentials.map((c, i) => (
                    <tr key={i} className="border-b">
                      <td className="p-2">{c.row}</td>
                      <td className="p-2">{c.name}</td>
                      <td className="p-2">{c.email || '-'}</td>
                      <td className="p-2 font-mono">{c.initialPassword || '-'}</td>
                      <td className={`p-2 ${c.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                        {c.status === 'success' ? 'Success' : `Failed: ${c.reason}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Button onClick={() => router.push('/admin/students')}>Go to Student List</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}