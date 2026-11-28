'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Clock, CheckCircle2, Award, ArrowRight, Play, FileText, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { examApi } from '@/lib/api/examApi';
import { resultApi } from '@/lib/api/resultApi';
import { authApi } from '@/lib/api/authApi';
import { Exam, Result, User } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function StudentDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentUser = authApi.getCurrentUser() || {
      id: 'user-stu-1',
      name: 'Alex Rivera',
      email: 'student@ps012.edu',
      studentId: 'STU-2026-8819',
      role: 'STUDENT',
    };
    setUser(currentUser);

    async function loadDashboardData() {
      try {
        const [fetchedExams, fetchedResults] = await Promise.all([
          examApi.getExams(),
          resultApi.getStudentResults(currentUser.studentId || 'STU-2026-8819'),
        ]);
        setExams(fetchedExams);
        setResults(fetchedResults);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const availableExams = exams.filter((e) => e.status === 'ACTIVE');
  const upcomingExams = exams.filter((e) => e.status === 'UPCOMING');
  const completedExams = exams.filter((e) => e.status === 'COMPLETED');

  // Backend returned values
  const latestResult = results[0];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-900/40 via-slate-900 to-slate-900 p-6 rounded-2xl border border-blue-500/20 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
              STUDENT PORTAL
            </span>
            <span className="text-xs text-slate-400">ID: {user?.studentId || 'STU-2026-8819'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Welcome back, {user?.name || 'Alex Rivera'}
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            PS012 Online Examination Engine • Connected to Spring Boot API Gateway
          </p>
        </div>

        {availableExams.length > 0 && (
          <Link href={`/student/exams/${availableExams[0].id}/instructions`}>
            <Button variant="primary" size="lg" className="shadow-lg shadow-blue-600/30">
              <Play className="w-4 h-4" />
              <span>Start {availableExams[0].title.split(':')[0]}</span>
            </Button>
          </Link>
        )}
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="bordered" className="p-5 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Available Exams
            </span>
            <BookOpen className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{availableExams.length}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Ready for attempt</span>
        </Card>

        <Card variant="bordered" className="p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Upcoming Exams
            </span>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{upcomingExams.length}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Scheduled on calendar</span>
        </Card>

        <Card variant="bordered" className="p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Completed Exams
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{completedExams.length + results.length}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Evaluated by Engine</span>
        </Card>

        <Card variant="bordered" className="p-5 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Recent Grade
            </span>
            <Award className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {latestResult ? `${latestResult.percentage}%` : 'N/A'}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {latestResult ? `${latestResult.obtainedMarks} / ${latestResult.totalMarks} Marks` : 'No results yet'}
          </span>
        </Card>
      </div>

      {/* Available Exams Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            Available Examinations
          </h2>
          <Link href="/student/exams" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
            View All Exams →
          </Link>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-400 font-mono text-sm">Loading available exams...</div>
        ) : availableExams.length === 0 ? (
          <Card variant="bordered" className="p-8 text-center text-slate-400">
            No active exams available at this moment.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableExams.map((exam) => (
              <Card key={exam.id} variant="default" className="flex flex-col justify-between hover:border-slate-700 transition-colors">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge status={exam.status} />
                    <span className="text-xs font-mono text-slate-400">{exam.durationMinutes} Minutes</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{exam.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{exam.description}</p>

                  <div className="grid grid-cols-3 gap-2 my-4 p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-medium">Questions</span>
                      <span className="font-semibold text-slate-200">{exam.questionCount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-medium">Total Marks</span>
                      <span className="font-semibold text-slate-200">{exam.totalMarks}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-medium">Mode</span>
                      <span className="font-semibold text-slate-200">{exam.evaluationMode}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-400">Ends: {formatTimestamp(exam.endTime)}</span>
                  <Link href={`/student/exams/${exam.id}/instructions`}>
                    <Button variant="primary" size="sm">
                      <span>Read Instructions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Recent Evaluation Status & Results */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-400" />
            Evaluation Status & Recent Results
          </h2>
          <Link href="/student/results" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
            View All Results →
          </Link>
        </div>

        {results.length === 0 ? (
          <Card variant="bordered" className="p-8 text-center text-slate-400">
            No completed exam evaluations recorded yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {results.map((res) => (
              <Card key={res.id} variant="bordered" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{res.examTitle}</span>
                    <Badge status={res.evaluationStatus} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
                    <span>Score: {res.obtainedMarks} / {res.totalMarks}</span>
                    <span>Percentage: {res.percentage}%</span>
                    <span>Date: {formatTimestamp(res.evaluatedDate)}</span>
                  </div>
                </div>

                <Link href={`/student/results/${res.id}`}>
                  <Button variant="outline" size="sm">
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Result Report</span>
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
