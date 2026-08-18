'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  nextLesson: { id: string } | null;
};

export default function StudentDashboard() {
  const router = useRouter();
  const { data: courses, isLoading } = useQuery<Course[]>({
    queryKey: ['student-courses'],
    queryFn: () => apiClient('/student/courses'),
  });

  if (isLoading) return <div className="text-gray-500">Loading your courses...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Learning</h2>
        <p className="text-gray-500">Continue where you left off or start a new course.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses && courses.length > 0 ? (
          courses.map((course) => (
            <Card key={course.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{course.title}</CardTitle>
                <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Progress</span>
                    <span className="font-semibold">{course.progressPercentage}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div 
                      className="h-2 rounded-full bg-blue-600 transition-all" 
                      style={{ width: `${course.progressPercentage}%` }} 
                    />
                  </div>
                </div>

                <Button 
                  onClick={() => {
                    if (course.nextLesson) {
                      router.push(`/student/lessons/${course.nextLesson.id}`);
                    } else {
                      router.push(`/student/courses/${course.slug}`);
                    }
                  }}
                >
                  {course.progressPercentage > 0 && course.nextLesson ? 'Continue Learning' : 'Start Course'}
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-gray-500">No courses available yet. Check back later!</p>
        )}
      </div>
    </div>
  );
}