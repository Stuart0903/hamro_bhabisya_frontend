'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Define the shape of a student based on our backend response
type Student = {
  id: string;
  name: string;
  email: string;
  status: string;
  studentProfile: {
    rollNumber: number;
    section: {
      name: string;
      class: { name: string };
    };
  } | null;
};

export default function StudentsListPage() {
  const { data: students, isLoading, isError } = useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: () => apiClient('/admin/students'),
  });

  if (isLoading) {
    return <div className="text-gray-500">Loading students...</div>;
  }

  if (isError) {
    return <div className="text-red-500">Failed to load students.</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">All Students</h2>
      
      <div className="rounded-lg border bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Section</TableHead>
              <TableHead>Roll No</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-500">
                  No students found. Add one to get started!
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.studentProfile?.section.class.name || '-'}</TableCell>
                  <TableCell>{student.studentProfile?.section.name || '-'}</TableCell>
                  <TableCell>{student.studentProfile?.rollNumber || '-'}</TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${student.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {student.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}