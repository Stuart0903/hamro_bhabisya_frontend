'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Quiz = {
  id: string;
  title: string;
  status: string;
  _count: { quizQuestions: number };
};

export default function AdminQuizzesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: quizzes, isLoading } = useQuery<Quiz[]>({
    queryKey: ['admin-quizzes'],
    queryFn: () => apiClient('/admin/quizzes'),
  });

  const createMutation = useMutation({
    mutationFn: (values: { title: string; description?: string }) =>
      apiClient('/admin/quizzes', {
        method: 'POST',
        body: JSON.stringify({ ...values, slug: values.title }), // Auto-generate slug on backend
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quizzes'] });
      setIsDialogOpen(false);
      setErrorMessage(null);
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to create quiz.');
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      title: formData.get('title') as string,
      description: formData.get('description') as string || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Quizzes</h2>
        <Button onClick={() => setIsDialogOpen(true)}>Create Quiz</Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Quiz</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Quiz Title</Label>
              <Input id="title" name="title" placeholder="Python Basics Quiz" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea id="description" name="description" />
            </div>
            {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Quiz'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {isLoading ? (
          <p className="text-gray-500">Loading quizzes...</p>
        ) : quizzes && quizzes.length > 0 ? (
          quizzes.map((quiz) => (
            <Card 
              key={quiz.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/admin/quizzes/${quiz.id}`)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{quiz.title}</CardTitle>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    quiz.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {quiz.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">{quiz._count.quizQuestions} Questions</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-gray-500">No quizzes found. Create one to get started!</p>
        )}
      </div>
    </div>
  );
}