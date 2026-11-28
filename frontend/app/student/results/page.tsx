'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, FileText, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { resultApi } from '@/lib/api/resultApi';
import { authApi } from '@/lib/api/authApi';
import { Result } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function StudentResultsListPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadResults() {
      try {
        const currentUser = authApi.getCurrentUser() || { studentId: 'STU-2026-8819' };
        const data = await resultApi.getStudentResults(currentUser.studentId || 'STU-2026-8819');
        setResults(data);
      } finally {
        setIsLoading(false);
      }
    }
    loadResults();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-emerald-400" />
          Examination Results & Evaluation Reports
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review officially finalized and AI-assisted examination evaluations.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-slate-400 font-mono text-sm">Loading result archive...</div>
      ) : results.length === 0 ? (
        <Card variant="bordered" className="p-12 text-center text-slate-400">
          No evaluation reports available.
        </Card>
      ) : (
        <div className="space-y-4">
          {results.map((res) => (
            <Card key={res.id} variant="default" className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge status={res.evaluationStatus} />
                  <span className="text-xs font-mono text-blue-400">ID: {res.id}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{res.examTitle}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
                  <span>Score: {res.obtainedMarks} / {res.totalMarks}</span>
                  <span>Percentage: {res.percentage}%</span>
                  <span>Evaluated: {formatTimestamp(res.evaluatedDate)}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 shrink-0">
                <div className="text-right font-mono">
                  <span className="text-2xl font-black text-emerald-400 block">{res.percentage}%</span>
                  <span className="text-[10px] text-slate-400 block uppercase">Final Grade</span>
                </div>

                <Link href={`/student/results/${res.id}`}>
                  <Button variant="primary">
                    <FileText className="w-4 h-4" />
                    <span>View Report</span>
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
