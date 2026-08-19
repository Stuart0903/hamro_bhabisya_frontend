'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Course = { id: string; title: string; slug: string; description: string; progressPercentage: number; nextLesson: { id: string } | null };
type Quiz = { id: string; title: string; description: string; timeLimit: number | null; _count: { quizQuestions: number } };

export default function StudentDashboard() {
  const router = useRouter();

  const { data: courses, isLoading: loadingCourses } = useQuery<Course[]>({
    queryKey: ['student-courses'],
    queryFn: () => apiClient('/student/courses'),
  });

  const { data: quizzes, isLoading: loadingQuizzes } = useQuery<Quiz[]>({
    queryKey: ['student-quizzes'],
    queryFn: () => apiClient('/student/quizzes'),
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Learning</h2>
        <p className="text-gray-500">Continue where you left off or start a new course.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loadingCourses ? <p>Loading courses...</p> : courses?.map(course => (
             <Card key={course.id}>
               <CardHeader><CardTitle>{course.title}</CardTitle></CardHeader>
               <CardContent>
                 <Button onClick={() => router.push(`/student/courses/${course.slug}`)}>View Course</Button>
               </CardContent>
             </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900">Quizzes</h2>
        <p className="text-gray-500">Test your knowledge.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loadingQuizzes ? <p>Loading quizzes...</p> : quizzes?.map(quiz => (
             <Card key={quiz.id}>
               <CardHeader><CardTitle>{quiz.title}</CardTitle></CardHeader>
               <CardContent>
                 <p className="text-sm text-gray-500 mb-4">{quiz._count.quizQuestions} Questions</p>
                 <Button onClick={() => router.push(`/student/quizzes/${quiz.id}`)}>Start Quiz</Button>
               </CardContent>
             </Card>
          ))}
        </div>
      </div>
    </div>
  );
}