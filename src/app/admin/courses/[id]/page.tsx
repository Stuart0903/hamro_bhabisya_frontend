'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type Course = {
  id: string;
  title: string;
  slug: string;
  status: string;
  modules: { id: string; title: string; order: number; status: string; _count: { lessons: number } }[];
};

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ['admin-course', params.id],
    queryFn: () => apiClient(`/admin/courses/${params.id}`),
  });

  const createModuleMutation = useMutation({
    mutationFn: (values: { title: string; description?: string }) =>
      apiClient(`/admin/courses/${params.id}/modules`, {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-course', params.id] });
      setIsDialogOpen(false);
      setErrorMessage(null);
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to create module.');
    },
  });

  const handleCreateModule = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    createModuleMutation.mutate({ title, description: description || undefined });
  };

  const togglePublish = () => {
    const newStatus = course?.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    apiClient(`/admin/courses/${params.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-course', params.id] }));
  };

  if (isLoading) return <p className="text-gray-500">Loading course...</p>;
  if (!course) return <p className="text-red-500">Course not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{course.title}</h2>
          <p className="text-sm text-gray-500">/{course.slug}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={togglePublish}>
            {course.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button onClick={() => setIsDialogOpen(true)}>Add Module</Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Module</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateModule} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Module Title</Label>
                  <Input id="title" name="title" placeholder="Introduction to Programming" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea id="description" name="description" />
                </div>
                {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
                <Button type="submit" disabled={createModuleMutation.isPending}>
                  {createModuleMutation.isPending ? 'Creating...' : 'Create Module'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Modules</h3>
        {course.modules.length === 0 ? (
          <p className="text-gray-500">No modules yet. Create one to get started!</p>
        ) : (
          course.modules.map((module, index) => (
            <Card 
              key={module.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/admin/modules/${module.id}`)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    <span className="text-gray-400 mr-2">{String(index + 1).padStart(2, '0')}.</span>
                    {module.title}
                  </CardTitle>
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    module.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {module.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">{module._count.lessons} Lessons</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}