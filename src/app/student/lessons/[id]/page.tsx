'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type Block = {
  id: string;
  type: string;
  content: any;
  order: number;
};

type Lesson = {
  id: string;
  title: string;
  description: string;
  status: string;
  contentBlocks: Block[];
  progress: { id: string }[];
  module: {
    id: string;
    title: string;
    courseId: string;
    course: { title: string };
  };
};

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: lesson, isLoading, isError } = useQuery<Lesson>({
    queryKey: ['student-lesson', params.id],
    queryFn: () => apiClient(`/student/lessons/${params.id}`),
  });

  const completeMutation = useMutation({
    mutationFn: () => apiClient(`/student/lessons/${params.id}/complete`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-lesson', params.id] });
      queryClient.invalidateQueries({ queryKey: ['student-courses'] });
    },
  });

  if (isLoading) return <div className="text-gray-500">Loading lesson...</div>;
  if (isError || !lesson) return <div className="text-red-500">Failed to load lesson. It may not be published.</div>;

  const isCompleted = lesson.progress.length > 0;

  const renderBlock = (block: Block) => {
    switch (block.type) {
      case 'HEADING':
        return <h2 key={block.id} className="text-2xl font-bold text-gray-900 mt-6 mb-2">{block.content.text}</h2>;
      case 'PARAGRAPH':
        return <p key={block.id} className="text-gray-700 leading-relaxed mb-4">{block.content.text}</p>;
      case 'CODE':
        return (
          <div key={block.id} className="relative mb-4">
            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono">
              <code>{block.content.code}</code>
            </pre>
            <Button
              size="sm"
              variant="secondary"
              className="absolute top-2 right-2"
              onClick={() => navigator.clipboard.writeText(block.content.code)}
            >
              Copy
            </Button>
          </div>
        );
      case 'IMAGE':
        return <img key={block.id} src={block.content.url} alt={block.content.alt} className="rounded-lg mb-4 max-w-full" />;
      case 'NOTE':
        return <div key={block.id} className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4 rounded-r-lg"><p className="text-blue-800 text-sm">💡 <strong>Note:</strong> {block.content.text}</p></div>;
      case 'WARNING':
        return <div key={block.id} className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 rounded-r-lg"><p className="text-yellow-800 text-sm">⚠️ <strong>Warning:</strong> {block.content.text}</p></div>;
      case 'EXAMPLE':
        return <div key={block.id} className="bg-green-50 border-l-4 border-green-400 p-4 mb-4 rounded-r-lg"><p className="text-green-800 text-sm"><strong>Example:</strong> {block.content.text}</p></div>;
      case 'LIST':
        return block.content.ordered ? (
          <ol key={block.id} className="list-decimal list-inside mb-4 space-y-1 text-gray-700">
            {block.content.items.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ol>
        ) : (
          <ul key={block.id} className="list-disc list-inside mb-4 space-y-1 text-gray-700">
            {block.content.items.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumbs */}
      <div className="text-sm text-gray-500 flex items-center gap-2">
        <button onClick={() => router.push('/student/dashboard')} className="hover:underline">{lesson.module.course.title}</button>
        <span>/</span>
        <span>{lesson.module.title}</span>
      </div>

      {/* Lesson Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{lesson.title}</h1>
        {lesson.description && <p className="text-lg text-gray-600 mt-2">{lesson.description}</p>}
      </div>

      <hr className="border-gray-200" />

      {/* Content Blocks */}
      <div className="space-y-2">
        {lesson.contentBlocks.length === 0 ? (
          <p className="text-gray-400 italic">This lesson has no content yet.</p>
        ) : (
          lesson.contentBlocks.map(renderBlock)
        )}
      </div>

      <hr className="border-gray-200" />

      {/* Mark as Complete */}
      <div className="flex justify-between items-center pt-4">
        <Button variant="outline" onClick={() => router.back()}>← Back</Button>
        {isCompleted ? (
          <Button disabled className="bg-green-600 hover:bg-green-700">
            ✓ Completed
          </Button>
        ) : (
          <Button onClick={() => completeMutation.mutate()} disabled={completeMutation.isPending}>
            {completeMutation.isPending ? 'Saving...' : 'Mark as Complete'}
          </Button>
        )}
      </div>
    </div>
  );
}