'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, FileText, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MOCK_RESULTS } from '@/lib/mock-data';
import { Result } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function AdminResultsArchivePage() {
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    setResults(Object.values(MOCK_RESULTS));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-emerald-400" />
          Master Student Results Archive
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Final evaluated grades, percentage scores, and AI review breakdowns across all exams.
        </p>
      </div>

      <Card variant="default" className="p-0 border-slate-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="p-4">Result ID</th>
              <th className="p-4">Student</th>
              <th className="p-4">Exam Title</th>
              <th className="p-4 text-center">Marks</th>
              <th className="p-4 text-center">Grade</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-mono">
            {results.map((res) => (
              <tr key={res.id} className="hover:bg-slate-900/60 transition-colors">
                <td className="p-4 text-blue-400 font-bold">{res.id}</td>
                <td className="p-4 font-sans font-semibold text-white">
                  <div>
                    <span>{res.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">{res.studentId}</span>
                  </div>
                </td>
                <td className="p-4 font-sans text-slate-200">{res.examTitle}</td>
                <td className="p-4 text-center font-bold text-slate-100">
                  {res.obtainedMarks} / {res.totalMarks}
                </td>
                <td className="p-4 text-center font-bold text-emerald-400">
                  {res.percentage}%
                </td>
                <td className="p-4">
                  <Badge status={res.evaluationStatus} />
                </td>
                <td className="p-4 text-right font-sans">
                  <Link href={`/student/results/${res.id}`}>
                    <Button variant="outline" size="sm">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Report</span>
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
