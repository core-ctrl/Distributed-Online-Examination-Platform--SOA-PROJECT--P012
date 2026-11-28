'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Users,
  FileCheck,
  Award,
  BarChart3,
  ClipboardList,
  Server,
  LogOut,
  ChevronRight,
  Cpu,
} from 'lucide-react';
import { User } from '@/lib/types';
import { authApi } from '@/lib/api/authApi';
import { Badge } from '@/components/ui/Badge';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = authApi.getCurrentUser();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      const mockAdmin: User = {
        id: 'user-adm-1',
        name: 'Dr. Eleanor Vance',
        email: 'admin@ps012.edu',
        role: 'ADMIN',
      };
      setUser(mockAdmin);
    } else {
      setUser(currentUser);
    }
  }, []);

  const handleLogout = () => {
    authApi.logout();
    router.push('/');
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Exam Management', href: '/admin/exams', icon: BookOpen },
    { label: 'Create Exam', href: '/admin/exams/create', icon: PlusCircle },
    { label: 'Evaluation Queue', href: '/admin/evaluations', icon: FileCheck },
    { label: 'Students Directory', href: '/admin/students', icon: Users },
    { label: 'Submissions', href: '/admin/submissions', icon: ClipboardList },
    { label: 'Student Results', href: '/admin/results', icon: Award },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Audit Trail Logs', href: '/admin/audit-logs', icon: ClipboardList },
    { label: 'Service Discovery', href: '/admin/services', icon: Server },
  ];

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Admin Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden md:flex sticky top-0 h-screen">
        <div className="p-5 space-y-6">
          {/* Admin Header */}
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-base shadow-lg shadow-blue-600/30">
              E
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-white block">
                EVALUPRO ADMIN
              </span>
              <span className="text-[10px] text-cyan-400 font-mono block">EVALUATION CONTROL</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin/dashboard'
                  ? pathname === '/admin/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-3">
          <div className="flex items-center justify-between">
            <Badge status="ACTIVE" className="text-[9px]">
              ADMIN ROLE
            </Badge>
            <span className="text-[10px] font-mono text-slate-500">GATEWAY 8080</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="truncate">
              <span className="text-xs font-semibold text-slate-200 block truncate">
                {user?.name || 'Dr. Eleanor Vance'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono block truncate">
                {user?.email}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-3.5 flex items-center justify-between md:justify-end shadow-sm">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold text-xs">
              P
            </div>
            <span className="font-extrabold text-xs text-white">PS012 ADMIN</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="hidden sm:flex items-center gap-1.5 bg-slate-950 px-3 py-1 rounded-md border border-slate-800">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              Groq Proxy: Isolated in Backend
            </span>
            <button
              onClick={handleLogout}
              className="md:hidden text-rose-400 hover:text-rose-300 font-medium"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
