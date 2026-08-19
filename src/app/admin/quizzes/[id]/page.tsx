'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type QuizQuestion = {
  id: string;
  order: number;
  question: { id: string; prompt: string; type: string };
};
type Quiz = {
  id: string;
  title: string;
  status: string;
  quizQuestions: QuizQuestion[];
};

type Question = {
  id: string;
  prompt: string;
  type: string;
  topic: string;
};

export default function QuizDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: quiz, isLoading } = useQuery<Quiz>({
    queryKey: ['admin-quiz', params.id],
    queryFn: () => apiClient(`/admin/quizzes/${params.id}`),
  });

  // Fetch all questions to display in the "Add Question" dialog
  const { data: allQuestions } = useQuery<Question[]>({
    queryKey: ['admin-questions'],
    queryFn: () => apiClient('/admin/questions'),
  });

  const addQuestionMutation = useMutation({
    mutationFn: (questionId: string) =>
      apiClient(`/admin/quizzes/${params.id}/questions/${questionId}`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quiz', params.id] });
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
    }
  });

  const removeQuestionMutation = useMutation({
    mutationFn: (questionId: string) =>
      apiClient(`/admin/quizzes/${params.id}/questions/${questionId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quiz', params.id] });
    }
  });

  const togglePublish = () => {
    const newStatus = quiz?.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    apiClient(`/admin/quizzes/${params.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-quiz', params.id] }));
  };

  if (isLoading) return <p className="text-gray-500">Loading quiz...</p>;
  if (!quiz) return <p className="text-red-500">Quiz not found.</p>;

  // Filter out questions already in the quiz
  const availableQuestions = allQuestions?.filter(
    (q) => !quiz.quizQuestions.some((qq) => qq.question.id === q.id)
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{quiz.title}</h2>
          <p className="text-sm text-gray-500">Status: {quiz.status}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={togglePublish}>
            {quiz.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>Add Question</Button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Questions in this Quiz</h3>
        {quiz.quizQuestions.length === 0 ? (
          <p className="text-gray-500">No questions added yet. Click "Add Question" to get started!</p>
        ) : (
          quiz.quizQuestions.map((qq, index) => (
            <Card key={qq.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 text-sm">{String(index + 1).padStart(2, '0')}.</span>
                  <div>
                    <p className="font-medium">{qq.question.prompt}</p>
                    <p className="text-xs text-gray-500">Type: {qq.question.type}</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="text-red-500"
                  onClick={() => removeQuestionMutation.mutate(qq.question.id)}
                >
                  Remove
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Question Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Question to Quiz</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {availableQuestions.length === 0 ? (
              <p className="text-gray-500 text-sm">All questions are already added, or no questions exist in the bank.</p>
            ) : (
              availableQuestions.map((q) => (
                <Card key={q.id} className="hover:shadow-sm">
                  <CardContent className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium">{q.prompt}</p>
                      <p className="text-xs text-gray-500">Topic: {q.topic} | Type: {q.type}</p>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        addQuestionMutation.mutate(q.id);
                      }}
                      disabled={addQuestionMutation.isPending}
                    >
                      Add
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
        </DialogContent>
      </Dialog>
    </div>
  );
}