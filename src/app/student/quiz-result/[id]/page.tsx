'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Result = {
  status: string;
  score: number | null;
  totalMarks: number | null;
  percentage: number | null;
  passed: boolean | null;
  answers: any[];
};

export default function QuizResultPage() {
  const params = useParams<{ id: string }>();

  const { data: result, isLoading, isError } = useQuery<Result>({
    queryKey: ['quiz-result', params.id],
    queryFn: () => apiClient(`/student/quiz-attempts/${params.id}/result`),
  });

  if (isLoading) return <div className="text-gray-500">Loading results...</div>;
  if (isError || !result) return <div className="text-red-500">Failed to load results.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-blue-800">Quiz Results</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-2">
          {result.score !== null ? (
            <>
              <p className="text-4xl font-bold text-blue-900">
                {result.percentage}%
              </p>
              <p className="text-lg text-gray-700">
                Score: {result.score} / {result.totalMarks}
              </p>
              <p className={`text-lg font-semibold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                {result.passed ? 'PASSED' : 'FAILED'}
              </p>
            </>
          ) : (
            <p className="text-gray-600">Results are not available yet.</p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Answer Review</h3>
        {result.answers.map((ans, index) => (
          <Card key={index}>
            <CardContent className="space-y-2 py-4">
              <p className="font-semibold">{ans.questionPrompt}</p>
              {ans.questionCode && (
                <pre className="bg-gray-900 text-gray-100 p-2 rounded text-sm overflow-x-auto">
                  <code>{ans.questionCode}</code>
                </pre>
              )}
              <div className="text-sm space-y-1">
                <p><span className="text-gray-500">Your Answer:</span> {JSON.stringify(ans.studentAnswer)}</p>
                {ans.isCorrect !== null && (
                  <p><span className="text-gray-500">Correct:</span> 
                    <span className={ans.isCorrect ? 'text-green-600 font-semibold ml-1' : 'text-red-600 font-semibold ml-1'}>
                      {ans.isCorrect ? 'Yes' : 'No'}
                    </span>
                  </p>
                )}
                {ans.explanation && (
                  <div className="mt-2 p-2 bg-blue-50 rounded text-blue-800 text-sm">
                    <strong>Explanation:</strong> {ans.explanation}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}