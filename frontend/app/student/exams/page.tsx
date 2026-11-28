'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight, Search, Clock, FileText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { examApi } from '@/lib/api/examApi';
import { Exam } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function StudentExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED'>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadExams() {
      try {
        const data = await examApi.getExams();
        setExams(data);
      } finally {
        setIsLoading(false);
      }
    }
    loadExams();
  }, []);

  const filteredExams = exams.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'ALL' || e.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-400" />
          Examinations Directory
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Browse active, upcoming, and completed online examinations hosted on Spring Boot API Gateway.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search exam title or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs w-full sm:w-auto">
          {(['ALL', 'ACTIVE', 'UPCOMING', 'COMPLETED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Exams Grid */}
      {isLoading ? (
        <div className="p-12 text-center font-mono text-sm text-slate-400">Loading exam catalogue...</div>
      ) : filteredExams.length === 0 ? (
        <Card variant="bordered" className="p-12 text-center text-slate-400">
          No examinations found matching your criteria.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExams.map((exam) => (
            <Card key={exam.id} variant="default" className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge status={exam.status} />
                  <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {exam.durationMinutes} mins
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{exam.title}</h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2">{exam.description}</p>

                <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-sans">Questions</span>
                    <span className="font-semibold text-slate-200">{exam.questionCount}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-sans">Total Marks</span>
                    <span className="font-semibold text-slate-200">{exam.totalMarks}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-sans">Mode</span>
                    <span className="font-semibold text-slate-200">{exam.evaluationMode}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">
                  Window: {formatTimestamp(exam.startTime)}
                </span>

                {exam.status === 'ACTIVE' ? (
                  <Link href={`/student/exams/${exam.id}/instructions`}>
                    <Button variant="primary" size="sm">
                      <span>Read Instructions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                ) : (
                  <Button variant="secondary" size="sm" disabled>
                    <span>{exam.status === 'UPCOMING' ? 'Not Started' : 'Concluded'}</span>
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
