'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Plus, Search, Clock, Award, PlayCircle, Edit3, Settings } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { examApi } from '@/lib/api/examApi';
import { Exam } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function AdminExamsListPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [search, setSearch] = useState('');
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

  const filteredExams = exams.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-400" />
            Exam Management Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Create, configure AI settings, and manage examination questions.
          </p>
        </div>

        <Link href="/admin/exams/create">
          <Button variant="primary" size="md" className="shadow-lg shadow-blue-600/20 font-bold">
            <Plus className="w-4 h-4" />
            <span>Create New Exam</span>
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="w-full max-w-md">
        <Input
          placeholder="Filter exams by title or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Exam Grid */}
      {isLoading ? (
        <div className="p-12 text-center font-mono text-sm text-slate-400">Loading exams from backend...</div>
      ) : filteredExams.length === 0 ? (
        <Card variant="bordered" className="p-12 text-center text-slate-400">
          No exams found matching your query.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExams.map((exam) => (
            <Card key={exam.id} variant="default" className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Badge status={exam.status} />
                    <span className="text-xs font-mono text-blue-400">ID: {exam.id}</span>
                  </div>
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
                    <span className="text-[10px] text-slate-500 uppercase block font-sans">AI Mode</span>
                    <span className="font-semibold text-emerald-400">{exam.evaluationMode}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">
                  Created: {formatTimestamp(exam.startTime)}
                </span>

                <Link href={`/admin/exams/${exam.id}/builder`}>
                  <Button variant="outline" size="sm">
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Question Builder</span>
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
