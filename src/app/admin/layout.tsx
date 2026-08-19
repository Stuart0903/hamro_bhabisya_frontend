'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { LogoutButton } from '@/components/logout-button';
import { LayoutDashboard, Users, BookOpen, FileQuestion, ClipboardList, Library } from 'lucide-react';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/courses', label: 'Courses', icon: BookOpen },
  { href: '/admin/questions', label: 'Question Bank', icon: Library },
  { href: '/admin/quizzes', label: 'Quizzes', icon: FileQuestion },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    apiClient<{ role: string }>('/auth/me')
      .then((user) => {
        if (user.role === 'ADMIN') setIsAuthorized(true);
        else router.replace('/');
      })
      .catch(() => router.replace('/'));
  }, [router]);

  if (!isAuthorized) {
    return <div className="flex h-screen w-full items-center justify-center text-slate">Verifying credentials...</div>;
  }

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-rule flex flex-col">
        <div className="p-6 border-b border-rule">
          <h1 className="font-bold text-xl text-ink">Admin Panel</h1>
          <p className="text-xs text-slate mt-1">Programming Academy</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-primary text-white' 
                    : 'text-slate hover:bg-rule/50 hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-rule">
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}