'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FileCheck, Sparkles, CheckCircle2, XCircle, ArrowRight, Eye, Edit2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { evaluationApi, EvaluationQueueItem } from '@/lib/api/evaluationApi';

export default function EvaluationQueuePage() {
  const [queue, setQueue] = useState<EvaluationQueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadQueue() {
      try {
        const data = await evaluationApi.getEvaluationQueue();
        setQueue(data);
      } finally {
        setIsLoading(false);
      }
    }
    loadQueue();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-amber-400" />
          AI & Manual Evaluation Review Queue
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review AI-suggested marks for subjective answers, perform instructor overrides, or approve scores.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center font-mono text-sm text-slate-400">Loading evaluation queue...</div>
      ) : queue.length === 0 ? (
        <Card variant="bordered" className="p-12 text-center text-slate-400">
          No pending items in evaluation queue.
        </Card>
      ) : (
        <Card variant="default" className="p-0 border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="p-4">Student</th>
                  <th className="p-4">Exam</th>
                  <th className="p-4">Question Prompt</th>
                  <th className="p-4 text-center">AI Marks</th>
                  <th className="p-4 text-center">Final Marks</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {queue.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-4 font-semibold text-white">
                      <div>
                        <span className="block">{item.studentName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{item.studentId}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-300 max-w-[140px] truncate">
                      {item.examTitle}
                    </td>
                    <td className="p-4 text-slate-300 max-w-xs truncate">
                      {item.questionText}
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-amber-400">
                      {item.aiSuggestedMarks} / {item.maxMarks}
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-emerald-400">
                      {item.finalMarks} / {item.maxMarks}
                    </td>
                    <td className="p-4">
                      <Badge status={item.status} />
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/admin/evaluations/${item.submissionId}`}>
                        <Button variant="primary" size="sm" className="font-bold gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
