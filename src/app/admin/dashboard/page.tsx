'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, FileQuestion, PlusCircle, Upload, ListChecks } from 'lucide-react';

export default function AdminDashboard() {
  const stats = [
    { label: 'Total Students', value: '--', icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Active Courses', value: '1', icon: BookOpen, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Quizzes', value: '1', icon: FileQuestion, color: 'bg-purple-50 text-purple-600' },
  ];

  const actions = [
    { href: '/admin/students/new', label: 'Add Student', desc: 'Create a single student account', icon: PlusCircle },
    { href: '/admin/students/import', label: 'Import Students', desc: 'Bulk upload via CSV file', icon: Upload },
    { href: '/admin/students', label: 'View Students', desc: 'Manage and search students', icon: ListChecks },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-ink">Dashboard</h2>
        <p className="text-slate mt-1">Welcome back, Admin. Here's what's happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-rule shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-ink mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="border-rule shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl text-ink">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link href={action.href} key={action.href}>
                <div className="group p-4 border border-rule rounded-xl card-hover cursor-pointer h-full">
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="h-5 w-5 text-primary group-hover:text-primary-hover" />
                    <h3 className="font-semibold text-ink">{action.label}</h3>
                  </div>
                  <p className="text-sm text-slate">{action.desc}</p>
                </div>
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}