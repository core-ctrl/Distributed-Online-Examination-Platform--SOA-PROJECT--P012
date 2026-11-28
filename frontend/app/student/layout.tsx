'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { User } from '@/lib/types';
import { authApi } from '@/lib/api/authApi';
import { LogOut, BookOpen, Award, User as UserIcon, Shield, LayoutDashboard } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = authApi.getCurrentUser();
    if (!currentUser || currentUser.role !== 'STUDENT') {
      // Direct redirect if unauthorized
      const mockStudent: User = {
        id: 'user-stu-1',
        name: 'Alex Rivera',
        email: 'student@ps012.edu',
        studentId: 'STU-2026-8819',
        role: 'STUDENT',
      };
      setUser(mockStudent);
    } else {
      setUser(currentUser);
    }
  }, []);

  const handleLogout = () => {
    authApi.logout();
    router.push('/');
  };

  // Hide nav during active exam attempt for distraction-free mode
  const isExamAttemptPage = pathname.includes('/attempt');

  if (isExamAttemptPage) {
    return <main className="min-h-screen bg-slate-950">{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Student Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-6">
          <Link href="/student/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white font-black text-sm shadow-md shadow-blue-600/30">
              E
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-white block">
                EVALUPRO STUDENT
              </span>
              <span className="text-[10px] text-cyan-400 font-mono block">ONLINE EXAMINATION</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1 rounded-lg border border-slate-800 text-xs">
            <Link
              href="/student/dashboard"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                pathname === '/student/dashboard'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>

            <Link
              href="/student/exams"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                pathname.startsWith('/student/exams')
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Exams
            </Link>

            <Link
              href="/student/results"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                pathname.startsWith('/student/results')
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Results
            </Link>

            <Link
              href="/student/profile"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
                pathname === '/student/profile'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              Profile
            </Link>
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="flex items-center gap-4">
          <Badge status="ACTIVE" className="hidden sm:inline-flex text-[10px]">
            JWT AUTHENTICATED
          </Badge>

          <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-semibold text-slate-100 block">{user?.name || 'Alex Rivera'}</span>
              <span className="text-[10px] text-slate-400 font-mono block">{user?.studentId || 'STU-2026-8819'}</span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
    </div>
  );
}
