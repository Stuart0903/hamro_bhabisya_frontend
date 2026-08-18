'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Lesson = { id: string; title: string; order: number; progress: { id: string }[] };
type Module = { id: string; title: string; order: number; lessons: Lesson[] };
type Course = { id: string; title: string; description: string; modules: Module[] };

export default function CourseOverviewPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ['student-course', params.slug],
    queryFn: () => apiClient(`/student/courses/${params.slug}`),
  });

  if (isLoading) return <div className="text-gray-500">Loading course...</div>;
  if (!course) return <div className="text-red-500">Course not found.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{course.title}</h2>
        <p className="text-gray-500">{course.description}</p>
      </div>

      <div className="space-y-8">
        {course.modules.map((module, mIndex) => (
          <div key={module.id} className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">
              <span className="text-gray-400 mr-2">Module {mIndex + 1}:</span>
              {module.title}
            </h3>
            <div className="space-y-2">
              {module.lessons.map((lesson, lIndex) => {
                const isCompleted = lesson.progress.length > 0;
                return (
                  <Card 
                    key={lesson.id} 
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => router.push(`/student/lessons/${lesson.id}`)}
                  >
                    <CardContent className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400 text-sm">{String(lIndex + 1).padStart(2, '0')}.</span>
                        <span className="font-medium">{lesson.title}</span>
                      </div>
                      {isCompleted ? (
                        <span className="text-green-600 text-sm font-semibold flex items-center gap-1">
                          ✓ Completed
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">○ Not started</span>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              {module.lessons.length === 0 && <p className="text-sm text-gray-400">No lessons in this module yet.</p>}
            </div>
          </div>
        ))}
        {course.modules.length === 0 && <p className="text-gray-500">No modules available yet.</p>}
      </div>
    </div>
  );
}