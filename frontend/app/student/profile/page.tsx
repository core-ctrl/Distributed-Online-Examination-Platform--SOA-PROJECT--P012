'use client';

import React, { useEffect, useState } from 'react';
import { User as UserIcon, Shield, Mail, Key, Cpu, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { authApi } from '@/lib/api/authApi';
import { User } from '@/lib/types';

export default function StudentProfilePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = authApi.getCurrentUser() || {
      id: 'user-stu-1',
      name: 'Alex Rivera',
      email: 'student@ps012.edu',
      studentId: 'STU-2026-8819',
      role: 'STUDENT',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    };
    setUser(currentUser);
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <UserIcon className="w-6 h-6 text-blue-400" />
          Student Account Profile
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Authenticated credentials & session token metadata verified by Spring Boot Auth Microservice.
        </p>
      </div>

      <Card variant="default" className="p-8 border-slate-800 space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-blue-600/30">
            {user?.name?.[0] || 'A'}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge status="ACTIVE">STUDENT ROLE</Badge>
              <span className="text-xs font-mono text-slate-400">ID: {user?.studentId}</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">{user?.name}</h2>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              Registered Email
            </span>
            <p className="text-sm font-semibold text-slate-200">{user?.email}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Authentication Mechanism
            </span>
            <p className="text-sm font-semibold text-slate-200">OAuth2 / Signed Bearer JWT</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-purple-400" />
              API Gateway Context
            </span>
            <p className="text-sm font-semibold text-slate-200">http://localhost:8080/api/v1</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              Examination Security
            </span>
            <p className="text-sm font-semibold text-slate-200">Distraction-Free Environment</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
