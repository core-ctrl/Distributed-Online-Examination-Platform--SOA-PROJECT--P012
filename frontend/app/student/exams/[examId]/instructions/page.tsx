'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Clock, AlertTriangle, ShieldCheck, CheckCircle2, Play, ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { examApi } from '@/lib/api/examApi';
import { submissionApi } from '@/lib/api/submissionApi';
import { authApi } from '@/lib/api/authApi';
import { Exam } from '@/lib/types';

export default function ExamInstructionsPage() {
  const router = useRouter();
  const params = useParams();
  const examId = params.examId as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    async function loadExamDetails() {
      try {
        const data = await examApi.getExamById(examId);
        setExam(data);
      } finally {
        setIsLoading(false);
      }
    }
    if (examId) loadExamDetails();
  }, [examId]);

  const handleBeginExam = async () => {
    if (!agreed) return;
    setIsStarting(true);
    try {
      const user = authApi.getCurrentUser() || { studentId: 'STU-2026-8819' };
      const sub = await submissionApi.createSubmission(examId, user.studentId || 'STU-2026-8819');
      router.push(`/student/exams/${examId}/attempt?submissionId=${sub.id}`);
    } catch (err) {
      console.error('Failed to begin exam attempt:', err);
      setIsStarting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400 font-mono">
        Retrieving examination rules from backend...
      </div>
    );
  }

  if (!exam) {
    return (
      <Card variant="bordered" className="p-8 text-center text-rose-400">
        Examination details could not be found.
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <button
        onClick={() => router.back()}
        className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Main Container Card */}
      <Card variant="default" className="p-8 border-slate-800 space-y-6">
        {/* Header */}
        <div className="border-b border-slate-800/80 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge status={exam.status} />
            <span className="text-xs font-mono text-blue-400">EXAM ID: {exam.id}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">{exam.title}</h1>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">{exam.description}</p>
        </div>

        {/* Exam Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-sm">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Time Allocated
            </span>
            <span className="font-bold text-slate-100 flex items-center gap-1.5 mt-1">
              <Clock className="w-4 h-4 text-blue-400" />
              {exam.durationMinutes} Minutes
            </span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Question Count
            </span>
            <span className="font-bold text-slate-100 mt-1 block">{exam.questionCount} Questions</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Total Marks
            </span>
            <span className="font-bold text-slate-100 mt-1 block">{exam.totalMarks} Marks</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Evaluation Engine
            </span>
            <span className="font-bold text-blue-400 mt-1 block">{exam.evaluationMode}</span>
          </div>
        </div>

        {/* Examination Guidelines */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Official Examination Protocol & Regulations
          </h2>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-5 rounded-xl border border-slate-800/80">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Autosave Integration:</strong> Your answers are saved periodically via calls to{' '}
                <code className="text-blue-400 font-mono">POST /api/v1/submissions/&#123;submissionId&#125;/answers</code>. Look for the "Saved" indicator at the top header.
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Authoritative Backend Countdown:</strong> The official examination clock is managed by the backend. When time reaches zero, your attempt will automatically submit.
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Security Policy:</strong> Correct answer keys are strictly obscured from student view during examination and until evaluation is completed by the AI engine / Admin review.
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Submission Integrity:</strong> Once you click "Submit Exam", your attempt is finalized and sent directly to the Spring Evaluation Queue.
              </span>
            </div>
          </div>
        </div>

        {/* Agreement Checkbox */}
        <div className="pt-4 border-t border-slate-800/80 space-y-4">
          <label className="flex items-center gap-3 cursor-pointer select-none text-xs text-slate-200">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500"
            />
            <span>I have read, understood, and agree to abide by the online examination rules.</span>
          </label>

          <Button
            onClick={handleBeginExam}
            disabled={!agreed}
            isLoading={isStarting}
            variant="success"
            size="lg"
            className="w-full font-bold shadow-lg shadow-emerald-600/30"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Begin Examination Now</span>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
