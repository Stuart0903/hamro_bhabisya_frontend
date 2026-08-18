'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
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

type Block = {
  id?: string;
  type: string;
  content: any;
  order: number;
};

type Lesson = {
  id: string;
  title: string;
  status: string;
  contentBlocks: Block[];
};

export default function LessonEditorPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: lesson, isLoading } = useQuery<Lesson>({
    queryKey: ['admin-lesson', params.id],
    queryFn: () => apiClient(`/admin/lessons/${params.id}`),
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (lesson?.contentBlocks) {
      setBlocks(lesson.contentBlocks);
    }
  }, [lesson]);

  const saveMutation = useMutation({
    mutationFn: (updatedBlocks: Block[]) =>
      apiClient(`/admin/lessons/${params.id}/content`, {
        method: 'PUT',
        body: JSON.stringify(updatedBlocks.map(({ type, content, order }) => ({ type, content, order }))),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-lesson', params.id] });
      setErrorMessage(null);
    },
    onError: (error) => {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to save content.');
    },
  });

  const togglePublish = () => {
    const newStatus = lesson?.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    apiClient(`/admin/lessons/${params.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    }).then(() => queryClient.invalidateQueries({ queryKey: ['admin-lesson', params.id] }));
  };

  const addBlock = (type: string) => {
    const newBlock: Block = {
      type,
      order: blocks.length + 1,
      content: getDefaultContent(type),
    };
    setBlocks([...blocks, newBlock]);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'CODE': return { language: 'python', code: '' };
      case 'LIST': return { items: [''], ordered: false };
      default: return { text: '' };
    }
  };

  const updateBlock = (index: number, newContent: any) => {
    const updatedBlocks = [...blocks];
    updatedBlocks[index].content = newContent;
    setBlocks(updatedBlocks);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === blocks.length - 1)) return;
    const newBlocks = [...blocks];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
    // Reassign order
    newBlocks.forEach((b, i) => b.order = i + 1);
    setBlocks(newBlocks);
  };

  const deleteBlock = (index: number) => {
    const newBlocks = blocks.filter((_, i) => i !== index);
    newBlocks.forEach((b, i) => b.order = i + 1);
    setBlocks(newBlocks);
  };

  if (isLoading) return <p className="text-gray-500">Loading lesson...</p>;
  if (!lesson) return <p className="text-red-500">Lesson not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{lesson.title}</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => saveMutation.mutate(blocks)} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button onClick={togglePublish}>
            {lesson.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Content Block</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2 flex-wrap">
          {['HEADING', 'PARAGRAPH', 'CODE', 'IMAGE', 'NOTE', 'WARNING', 'LIST'].map((type) => (
            <Button key={type} size="sm" variant="secondary" onClick={() => addBlock(type)}>
              + {type}
            </Button>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {blocks.map((block, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{block.type}</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => moveBlock(index, 'up')}>↑</Button>
                <Button size="sm" variant="ghost" onClick={() => moveBlock(index, 'down')}>↓</Button>
                <Button size="sm" variant="ghost" className="text-red-500" onClick={() => deleteBlock(index)}>✕</Button>
              </div>
            </CardHeader>
            <CardContent>
              {block.type === 'CODE' ? (
                <div className="space-y-2">
                  <Input 
                    defaultValue={block.content.language} 
                    onChange={(e) => updateBlock(index, { ...block.content, language: e.target.value })}
                    placeholder="Language (e.g., python)"
                  />
                  <Textarea 
                    defaultValue={block.content.code}
                    onChange={(e) => updateBlock(index, { ...block.content, code: e.target.value })}
                    placeholder="print('Hello World')"
                    className="font-mono"
                  />
                </div>
              ) : block.type === 'LIST' ? (
                <div className="space-y-2">
                  <Textarea 
                    defaultValue={block.content.items.join('\n')}
                    onChange={(e) => updateBlock(index, { ...block.content, items: e.target.value.split('\n') })}
                    placeholder="Enter each list item on a new line"
                  />
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      defaultChecked={block.content.ordered}
                      onChange={(e) => updateBlock(index, { ...block.content, ordered: e.target.checked })}
                    />
                    <Label>Ordered List?</Label>
                  </div>
                </div>
              ) : block.type === 'IMAGE' ? (
                <div className="space-y-2">
                  <Input 
                    defaultValue={block.content.url}
                    onChange={(e) => updateBlock(index, { ...block.content, url: e.target.value })}
                    placeholder="Image URL"
                  />
                  <Input 
                    defaultValue={block.content.alt}
                    onChange={(e) => updateBlock(index, { ...block.content, alt: e.target.value })}
                    placeholder="Alt text"
                  />
                </div>
              ) : (
                <Textarea 
                  defaultValue={block.content.text}
                  onChange={(e) => updateBlock(index, { ...block.content, text: e.target.value })}
                  placeholder="Enter text..."
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
    </div>
  );
}