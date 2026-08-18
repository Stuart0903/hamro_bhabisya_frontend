'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const studentSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  class: z.string().min(1, 'Class is required'),
  section: z.string().min(1, 'Section is required'),
  roll_no: z.coerce.number().int().positive('Roll must be a positive number'),
  email: z.string().email().optional().or(z.literal('')),
});

type StudentValues = z.infer<typeof studentSchema>;

export default function AddStudentPage() {
  const router = useRouter();
  const [successData, setSuccessData] = useState<{ email: string; password: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<StudentValues>({
    resolver: zodResolver(studentSchema),
  });

  const onSubmit = async (values: StudentValues) => {
    setErrorMessage(null);
    setSuccessData(null);
    try {
      const payload = { ...values, email: values.email || undefined };
      const result = await apiClient<{ user: { email: string }; initialPassword: string }>('/admin/students', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setSuccessData({ email: result.user.email, password: result.initialPassword });
    } catch (error) {
      if (error instanceof ApiError) setErrorMessage(error.message);
      else setErrorMessage('Failed to create student.');
    }
  };

  if (successData) {
    return (
      <div className="max-w-2xl space-y-6">
        <Card className="border-green-500 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">Student Created Successfully!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-green-900">Provide these credentials to the student. This is the only time the password will be shown.</p>
            <div className="rounded-md bg-white p-4 border">
              <p><strong>Email:</strong> {successData.email}</p>
              <p><strong>Initial Password:</strong> {successData.password}</p>
            </div>
            <div className="flex gap-4 pt-4">
              <Button onClick={() => router.push('/admin/students')}>View Students</Button>
              <Button variant="outline" onClick={() => setSuccessData(null)}>Add Another</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold">Add New Student</h2>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Ram Shrestha" {...register('name')} />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="class">Class</Label>
                <Input id="class" placeholder="7" {...register('class')} />
                {errors.class && <p className="text-sm text-red-500">{errors.class.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="section">Section</Label>
                <Input id="section" placeholder="B" {...register('section')} />
                {errors.section && <p className="text-sm text-red-500">{errors.section.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roll_no">Roll Number</Label>
              <Input id="roll_no" type="number" placeholder="15" {...register('roll_no')} />
              {errors.roll_no && <p className="text-sm text-red-500">{errors.roll_no.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email (Optional)</Label>
              <Input id="email" type="email" placeholder="Leave blank to auto-generate" {...register('email')} />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>

            {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating...' : 'Create Student'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}