'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Option = { id: string; text: string; order: number };
type QuizQuestion = {
  id: string;
  order: number;
  question: {
    id: string;
    type: string;
    prompt: string;
    code: string | null;
    marks: number;
    options: Option[];
  };
};
type Quiz = {
  id: string;
  title: string;
  description: string;
  quizQuestions: QuizQuestion[];
};

export default function StudentQuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: quiz, isLoading } = useQuery<Quiz>({
    queryKey: ['student-quiz', params.id],
    queryFn: () => apiClient(`/student/quizzes/${params.id}`),
  });

  const startAttemptMutation = useMutation({
    mutationFn: () => apiClient<{ id: string }>(`/student/quizzes/${params.id}/attempts`, { method: 'POST' }),
    onSuccess: (attempt) => setAttemptId(attempt.id),
    onError: (err) => {
      if (err instanceof ApiError) setErrorMessage(err.message);
    }
  });

  const submitAttemptMutation = useMutation({
    mutationFn: () => {
      if (!attemptId) throw new Error("No attempt ID");
      const formattedAnswers = Object.entries(answers).map(([quizQuestionId, answer]) => ({
        quizQuestionId,
        studentAnswer: answer,
      }));
      return apiClient(`/student/quiz-attempts/${attemptId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: formattedAnswers }),
      });
    },
    onSuccess: () => {
      if (attemptId) router.push(`/student/quiz-results/${attemptId}`);
    },
    onError: (err) => {
      if (err instanceof ApiError) setErrorMessage(err.message);
    }
  });

  const handleAnswerChange = (quizQuestionId: string, answer: any) => {
    setAnswers((prev) => ({ ...prev, [quizQuestionId]: answer }));
  };

  if (isLoading) return <div className="text-gray-500">Loading quiz...</div>;
  if (!quiz) return <div className="text-red-500">Quiz not found or not published.</div>;

  if (!attemptId) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 text-center">
        <h2 className="text-3xl font-bold">{quiz.title}</h2>
        <p className="text-gray-600">{quiz.description}</p>
        <p className="text-sm text-gray-500">{quiz.quizQuestions.length} Questions</p>
        {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
        <Button size="lg" onClick={() => startAttemptMutation.mutate()} disabled={startAttemptMutation.isPending}>
          {startAttemptMutation.isPending ? 'Starting...' : 'Start Quiz'}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{quiz.title}</h2>
        <Button onClick={() => submitAttemptMutation.mutate()} disabled={submitAttemptMutation.isPending}>
          {submitAttemptMutation.isPending ? 'Submitting...' : 'Submit Quiz'}
        </Button>
      </div>

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

      {quiz.quizQuestions.map((qq, index) => {
        const q = qq.question;
        return (
          <Card key={qq.id}>
            <CardHeader>
              <CardTitle className="text-lg">
                <span className="text-gray-400 mr-2">{index + 1}.</span>
                {q.prompt}
              </CardTitle>
              {q.code && (
                <pre className="bg-gray-900 text-gray-100 p-3 rounded-md text-sm mt-2 overflow-x-auto">
                  <code>{q.code}</code>
                </pre>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {q.type === 'TRUE_FALSE' && (
                <div className="flex gap-4">
                  <Button
                    variant={answers[qq.id]?.answer === true ? "default" : "outline"}
                    onClick={() => handleAnswerChange(qq.id, { answer: true })}
                  >
                    True
                  </Button>
                  <Button
                    variant={answers[qq.id]?.answer === false ? "default" : "outline"}
                    onClick={() => handleAnswerChange(qq.id, { answer: false })}
                  >
                    False
                  </Button>
                </div>
              )}

              {q.type === 'MULTIPLE_CHOICE' && (
                <div className="space-y-2">
                  {q.options.map((opt) => (
                    <div 
                      key={opt.id} 
                      className={`p-3 border rounded-md cursor-pointer hover:bg-gray-50 ${answers[qq.id]?.optionId === opt.id ? 'bg-blue-50 border-blue-400' : ''}`}
                      onClick={() => handleAnswerChange(qq.id, { optionId: opt.id })}
                    >
                      {opt.text}
                    </div>
                  ))}
                </div>
              )}

              {q.type === 'OUTPUT_PREDICTION' && (
                <div className="space-y-2">
                  <Label htmlFor={`output-${qq.id}`}>Your Answer</Label>
                  <Input 
                    id={`output-${qq.id}`}
                    value={answers[qq.id]?.answer || ''}
                    onChange={(e) => handleAnswerChange(qq.id, { answer: e.target.value })}
                    placeholder="Type expected output..."
                  />
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}