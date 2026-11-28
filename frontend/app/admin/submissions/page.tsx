'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MOCK_SUBMISSIONS } from '@/lib/mock-data';
import { Submission } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    setSubmissions(MOCK_SUBMISSIONS);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-blue-400" />
          Examination Submissions Directory
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete log of student attempt submissions recorded by Spring Boot Submission Service.
        </p>
      </div>

      <Card variant="default" className="p-0 border-slate-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="p-4">Sub ID</th>
              <th className="p-4">Student</th>
              <th className="p-4">Exam Title</th>
              <th className="p-4">Submitted At</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-mono">
            {submissions.map((sub) => (
              <tr key={sub.id} className="hover:bg-slate-900/60 transition-colors">
                <td className="p-4 text-blue-400 font-bold">{sub.id}</td>
                <td className="p-4 font-sans font-semibold text-white">
                  <div>
                    <span>{sub.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">{sub.studentId}</span>
                  </div>
                </td>
                <td className="p-4 font-sans text-slate-200">{sub.examTitle}</td>
                <td className="p-4 text-slate-400">{formatTimestamp(sub.submittedAt)}</td>
                <td className="p-4">
                  <Badge status={sub.status} />
                </td>
                <td className="p-4 text-right font-sans">
                  <Link href={`/admin/evaluations/${sub.id}`}>
                    <Button variant="primary" size="sm">
                      <span>Review</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
