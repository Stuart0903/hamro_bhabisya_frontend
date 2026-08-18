import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--</div> {/* We will wire this up with real data later */}
          </CardContent>
        </Card>
        {/* Add Active/Disabled cards here later */}
      </div>

      <div className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Quick Actions</h3>
        <div className="flex flex-wrap gap-4">
          <Link href="/admin/students/new">
            <Button>Add Student</Button>
          </Link>
          <Link href="/admin/students/import">
            <Button variant="outline">Import Students (CSV)</Button>
          </Link>
          <Link href="/admin/students">
            <Button variant="secondary">View Students</Button>
          </Link>

          <Link href="/admin/courses">
            <Button variant="default">Manage Courses</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}