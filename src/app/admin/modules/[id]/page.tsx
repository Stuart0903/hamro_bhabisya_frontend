'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type Module = {
  id: string;
  title: string;
  status: string;
  lessons: { id: string; title: string; order: number; status: string }[];
};

export default function ModuleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: module, isLoading } = useQuery<Module>({
    queryKey: ['admin-module', params.id],
    queryFn: () => apiClient(`/admin/modules/${params.id}`),
  });

  const createLessonMutation = useMutation({
    mutationFn: (values: { title: string; description?: string }) =>
      apiClient(`/admin/modules/${params.id}/lessons`, {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-module', params.id] });
      setIsDialogOpen(false);
      setErrorMessage(null);
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to create lesson.');
    },
  });

  const handleCreateLesson = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    createLessonMutation.mutate({ title, description: description || undefined });
  };

  // Function to toggle module publish status
  const togglePublish = () => {
    const newStatus = module?.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    apiClient(`/admin/modules/${params.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-module', params.id] }));
  };

  if (isLoading) return <p className="text-gray-500">Loading module...</p>;
  if (!module) return <p className="text-red-500">Module not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{module.title}</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={togglePublish}>
            {module.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </Button>
          <Button onClick={() => setIsDialogOpen(true)}>Add Lesson</Button>
        </div>
      </div>

      {/* Dialog for creating a new lesson */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Lesson</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateLesson} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Lesson Title</Label>
              <Input id="title" name="title" placeholder="What is Python?" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea id="description" name="description" />
            </div>
            {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
            <Button type="submit" disabled={createLessonMutation.isPending}>
              {createLessonMutation.isPending ? 'Creating...' : 'Create Lesson'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Lessons</h3>
        {module.lessons.length === 0 ? (
          <p className="text-gray-500">No lessons yet. Create one to get started!</p>
        ) : (
          module.lessons.map((lesson, index) => (
            <Card 
              key={lesson.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/admin/lessons/${lesson.id}`)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    <span className="text-gray-400 mr-2">{String(index + 1).padStart(2, '0')}.</span>
                    {lesson.title}
                  </CardTitle>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    lesson.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {lesson.status}
                  </span>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}