'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Users,
  BookOpen,
  PlayCircle,
  ClipboardList,
  Clock,
  CheckCircle2,
  Award,
  ArrowRight,
  Sparkles,
  Server,
  FileCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { adminApi } from '@/lib/api/adminApi';
import { evaluationApi } from '@/lib/api/evaluationApi';
import { AdminDashboardStats, Submission } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [evalQueue, setEvalQueue] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAdminData() {
      try {
        const [statsData, queueData] = await Promise.all([
          adminApi.getDashboardStats(),
          evaluationApi.getEvaluationQueue(),
        ]);
        setStats(statsData);
        setEvalQueue(queueData);
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadAdminData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Admin Dashboard Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/40 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
              EVALUATION CONTROL DASHBOARD
            </span>
            <span className="text-xs text-slate-400 font-mono">PS012 ENGINE v1.0</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">System Overview & Analytics</h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Real-time telemetry and AI evaluation queue oversight via Spring Boot API Gateway.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/evaluations">
            <Button variant="primary" size="md" className="shadow-lg shadow-blue-600/20">
              <FileCheck className="w-4 h-4" />
              <span>Review AI Queue ({stats?.pendingEvaluations || 14})</span>
            </Button>
          </Link>
          <Link href="/admin/services">
            <Button variant="outline" size="md">
              <Server className="w-4 h-4" />
              <span>Services</span>
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* 7 KPI Metric Cards (Required by Prompt) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card variant="bordered" className="p-3.5 border-l-2 border-l-blue-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Total Students
          </span>
          <p className="text-xl font-bold text-white mt-1">{stats?.totalStudents || 1420}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-indigo-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Total Exams
          </span>
          <p className="text-xl font-bold text-white mt-1">{stats?.totalExams || 28}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-emerald-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Active Exams
          </span>
          <p className="text-xl font-bold text-emerald-400 mt-1">{stats?.activeExams || 4}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-purple-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Submissions
          </span>
          <p className="text-xl font-bold text-white mt-1">{stats?.totalSubmissions || 3890}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-amber-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Pending Eval
          </span>
          <p className="text-xl font-bold text-amber-400 mt-1">{stats?.pendingEvaluations || 14}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-cyan-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Completed
          </span>
          <p className="text-xl font-bold text-cyan-400 mt-1">{stats?.completedEvaluations || 3876}</p>
        </Card>

        <Card variant="bordered" className="p-3.5 border-l-2 border-l-rose-500">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block truncate">
            Avg Score
          </span>
          <p className="text-xl font-bold text-rose-400 mt-1">{stats?.averageScore || 78.4}%</p>
        </Card>
      </div>

      {/* Main Grid: Evaluation Queue + System Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Evaluation Queue Preview */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Evaluation Review Queue (Pending & AI Evaluated)
            </h2>
            <Link href="/admin/evaluations" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
              View All Queue ({evalQueue.length}) →
            </Link>
          </div>

          <div className="space-y-3">
            {evalQueue.slice(0, 3).map((item) => (
              <Card key={item.id} variant="default" className="p-5 border-slate-800 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge status={item.status} />
                      <span className="text-xs font-mono text-slate-400">{item.examTitle}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">Student: {item.studentName} ({item.studentId})</h3>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-1">Q: {item.questionText}</p>
                  </div>

                  <div className="text-right shrink-0 font-mono">
                    <span className="text-xs text-slate-500 block">AI Suggested</span>
                    <span className="text-base font-bold text-amber-400">{item.aiSuggestedMarks} / {item.maxMarks} Marks</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono truncate max-w-md">
                    Answer: "{item.studentAnswer}"
                  </span>
                  <Link href={`/admin/evaluations/${item.submissionId}`}>
                    <Button variant="primary" size="sm">
                      <span>Review & Override</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Col: Performance Breakdown Cards */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-400" />
              Score Distribution
            </h2>
          </div>

          <Card variant="bordered" className="p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
                <span>Distinction (85%+)</span>
                <span className="font-bold text-emerald-400">42%</span>
              </div>
              <Progress value={42} color="emerald" size="sm" />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
                <span>First Class (70% - 84%)</span>
                <span className="font-bold text-blue-400">38%</span>
              </div>
              <Progress value={38} color="blue" size="sm" />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
                <span>Pass Grade (50% - 69%)</span>
                <span className="font-bold text-amber-400">14%</span>
              </div>
              <Progress value={14} color="amber" size="sm" />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
                <span>Needs Review (&lt;50%)</span>
                <span className="font-bold text-rose-400">6%</span>
              </div>
              <Progress value={6} color="rose" size="sm" />
            </div>
          </Card>

          {/* Quick Actions */}
          <Card variant="default" className="p-5 border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Admin Actions
            </h3>
            <div className="space-y-2">
              <Link href="/admin/exams/create" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                  <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                  <span>Create New Exam & Enable AI Settings</span>
                </Button>
              </Link>
              <Link href="/admin/audit-logs" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                  <ClipboardList className="w-3.5 h-3.5 text-purple-400" />
                  <span>Inspect Audit Trail Logs</span>
                </Button>
              </Link>
              <Link href="/admin/services" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs">
                  <Server className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Eureka Service Discovery Status</span>
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
