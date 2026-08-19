'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PlusCircle, Trash2, Library } from 'lucide-react';

type Question = {
  id: string;
  prompt: string;
  type: string;
  topic: string;
  difficulty: string;
  status: string;
  marks: number;
};

export default function AdminQuestionsPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [questionType, setQuestionType] = useState('TRUE_FALSE');
  const [options, setOptions] = useState([{ text: '', isCorrect: false, order: 1 }]);
  const [outputAnswer, setOutputAnswer] = useState('');

  const { data: questions, isLoading } = useQuery<Question[]>({
    queryKey: ['admin-questions'],
    queryFn: () => apiClient('/admin/questions'),
  });

  const createMutation = useMutation({
    mutationFn: (values: any) =>
      apiClient('/admin/questions', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
      setIsDialogOpen(false);
      setErrorMessage(null);
      // Reset form
      setOptions([{ text: '', isCorrect: false, order: 1 }]);
      setOutputAnswer('');
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to create question.');
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(e.currentTarget);

    const baseData: any = {
      type: questionType,
      prompt: formData.get('prompt'),
      topic: formData.get('topic'),
      difficulty: formData.get('difficulty') || 'EASY',
      marks: parseInt(formData.get('marks') as string) || 1,
      explanation: formData.get('explanation') || undefined,
    };

    if (questionType === 'TRUE_FALSE') {
      baseData.answerConfig = { answer: formData.get('tf_answer') === 'true' };
    } else if (questionType === 'MULTIPLE_CHOICE' || questionType === 'MULTIPLE_SELECT') {
      baseData.options = options.map((opt, i) => ({
        text: formData.get(`opt_${i}`) as string,
        isCorrect: opt.isCorrect,
        order: i + 1,
      })).filter(opt => opt.text !== '');
    } else if (questionType === 'OUTPUT_PREDICTION') {
      baseData.answerConfig = { answer: outputAnswer, comparisonMode: 'NORMALIZED' };
    }

    createMutation.mutate(baseData);
  };

  const addOption = () => {
    setOptions([...options, { text: '', isCorrect: false, order: options.length + 1 }]);
  };

  const removeOption = (index: number) => {
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const toggleCorrect = (index: number) => {
    const newOptions = options.map((opt, i) => {
      // For Multiple Choice, only one can be correct (radio behavior)
      if (questionType === 'MULTIPLE_CHOICE') {
        return { ...opt, isCorrect: i === index ? !opt.isCorrect : false };
      }
      // For Multiple Select, toggle independently
      return { ...opt, isCorrect: i === index ? !opt.isCorrect : opt.isCorrect };
    });
    setOptions(newOptions);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Library className="h-6 w-6 text-primary" />
            Question Bank
          </h2>
          <p className="text-slate mt-1">Create and manage reusable questions.</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="bg-primary hover:bg-primary-hover text-white">
          <PlusCircle className="mr-2 h-4 w-4" /> Create Question
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border border-rule">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-ink">Create New Question</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate font-medium">Question Type</Label>
              <Select value={questionType} onValueChange={(val) => {
                setQuestionType(val || "");
                if (val !== 'MULTIPLE_CHOICE' && val !== 'MULTIPLE_SELECT') {
                  setOptions([{ text: '', isCorrect: false, order: 1 }]);
                }
              }}>
                <SelectTrigger className="border-rule bg-bg"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="TRUE_FALSE">True / False</SelectItem>
                  <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                  <SelectItem value="MULTIPLE_SELECT">Multiple Select</SelectItem>
                  <SelectItem value="OUTPUT_PREDICTION">Output Prediction</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prompt" className="text-slate font-medium">Question Prompt</Label>
              <Textarea id="prompt" name="prompt" placeholder="What is the output of print(2+2)?" required className="border-rule bg-bg min-h-[80px]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="topic" className="text-slate font-medium">Topic</Label>
                <Input id="topic" name="topic" placeholder="Variables" required className="border-rule bg-bg" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-slate font-medium">Difficulty</Label>
                <Select name="difficulty" defaultValue="EASY">
                  <SelectTrigger className="border-rule bg-bg"><SelectValue placeholder="Select difficulty" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EASY">Easy</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HARD">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="marks" className="text-slate font-medium">Marks</Label>
              <Input id="marks" name="marks" type="number" defaultValue="1" className="border-rule bg-bg" />
            </div>

            {/* Dynamic Answer Section */}
            <div className="space-y-2 p-4 rounded-lg border border-rule bg-bg">
              <Label className="text-slate font-medium">Answer Configuration</Label>
              
              {questionType === 'TRUE_FALSE' && (
                <Select name="tf_answer" defaultValue="true">
                  <SelectTrigger className="border-rule bg-card"><SelectValue placeholder="Select answer" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">True</SelectItem>
                    <SelectItem value="false">False</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {(questionType === 'MULTIPLE_CHOICE' || questionType === 'MULTIPLE_SELECT') && (
                <div className="space-y-3">
                  {options.map((opt, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleCorrect(index)}
                        className={`h-5 w-5 rounded-${questionType === 'MULTIPLE_CHOICE' ? 'full' : 'md'} border-2 flex items-center justify-center transition-colors ${opt.isCorrect ? 'bg-success border-success' : 'border-rule bg-card'}`}
                      >
                        {opt.isCorrect && <span className="text-white text-xs">✓</span>}
                      </button>
                      <Input 
                        name={`opt_${index}`} 
                        placeholder={`Option ${index + 1}`} 
                        className="border-rule bg-card flex-1" 
                      />
                      {options.length > 1 && (
                        <Button type="button" size="icon" variant="ghost" onClick={() => removeOption(index)}>
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button type="button" onClick={addOption} size="sm" variant="outline" className="border-primary text-primary hover:bg-primary/5">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Option
                  </Button>
                </div>
              )}

              {questionType === 'OUTPUT_PREDICTION' && (
                <div className="space-y-2">
                  <Textarea 
                    value={outputAnswer}
                    onChange={(e) => setOutputAnswer(e.target.value)}
                    placeholder="Expected output..."
                    className="font-mono text-sm border-rule bg-card min-h-[80px]"
                  />
                  <p className="text-xs text-slate">Comparison mode: Normalized (ignores case/whitespace)</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="explanation" className="text-slate font-medium">Explanation (Optional)</Label>
              <Textarea id="explanation" name="explanation" className="border-rule bg-bg" />
            </div>

            {errorMessage && <p className="text-sm text-danger bg-danger/5 p-2 rounded">{errorMessage}</p>}
            <Button type="submit" disabled={createMutation.isPending} className="bg-primary hover:bg-primary-hover text-white w-full">
              {createMutation.isPending ? 'Creating...' : 'Create Question'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {isLoading ? (
          <p className="text-slate">Loading questions...</p>
        ) : questions && questions.length > 0 ? (
          questions.map((q) => (
            <Card key={q.id} className="bg-card border-rule shadow-sm card-hover">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold text-ink">{q.prompt}</p>
                  <div className="flex gap-4 text-xs text-slate mt-2 font-mono">
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded">{q.type}</span>
                    <span>Topic: {q.topic}</span>
                    <span>Difficulty: {q.difficulty}</span>
                    <span>Marks: {q.marks}</span>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${q.status === 'PUBLISHED' ? 'bg-success/10 text-success' : 'bg-slate/10 text-slate'}`}>
                  {q.status}
                </span>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-10 border border-dashed border-rule rounded-lg">
            <p className="text-slate">No questions found. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}