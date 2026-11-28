'use client';

import React, { useEffect, useState } from 'react';
import { Users, Mail, Shield, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { MOCK_USERS } from '@/lib/mock-data';
import { User } from '@/lib/types';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setStudents(MOCK_USERS.filter((u) => u.role === 'STUDENT'));
  }, []);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-400" />
          Enrolled Student Directory
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Registered student profiles and authentication IDs managed by Spring Boot Auth Microservice.
        </p>
      </div>

      <div className="w-full max-w-md">
        <Input
          placeholder="Search student by name, email, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search className="w-4 h-4" />}
        />
      </div>

      <Card variant="default" className="p-0 border-slate-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="p-4">Student Name</th>
              <th className="p-4">Student ID</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filtered.map((stu) => (
              <tr key={stu.id} className="hover:bg-slate-900/60 transition-colors">
                <td className="p-4 font-semibold text-white flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                    {stu.name[0]}
                  </div>
                  <span>{stu.name}</span>
                </td>
                <td className="p-4 font-mono text-blue-400 font-bold">{stu.studentId}</td>
                <td className="p-4 text-slate-300 font-mono">{stu.email}</td>
                <td className="p-4 font-mono">{stu.role}</td>
                <td className="p-4">
                  <Badge status="ACTIVE" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
