'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, XCircle, Clock, FileText, ArrowLeft, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { resultApi } from '@/lib/api/resultApi';
import { Result } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';

export default function StudentResultDetailPage() {
  const router = useRouter();
  const params = useParams();
  const resultId = params.resultId as string;

  const [result, setResult] = useState<Result | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadResult() {
      try {
        const data = await resultApi.getResultById(resultId);
        setResult(data);
      } catch (err) {
        console.error('Failed to load result:', err);
      } finally {
        setIsLoading(false);
      }
    }
    if (resultId) loadResult();
  }, [resultId]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400 font-mono">
        Fetching official evaluation report from Spring Gateway...
      </div>
    );
  }

  if (!result) {
    return (
      <Card variant="bordered" className="p-8 text-center text-rose-400">
        Evaluation report not found.
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <button
        onClick={() => router.push('/student/dashboard')}
        className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Main Score Header Card */}
      <Card variant="default" className="p-8 border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge status={result.evaluationStatus} />
              <span className="text-xs font-mono text-blue-400">RESULT ID: {result.id}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">{result.examTitle}</h1>
            <span className="text-xs text-slate-400 font-mono mt-1 block">
              Student: {result.studentName} ({result.studentId}) • Evaluated on: {formatTimestamp(result.evaluatedDate)}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center min-w-[140px]">
            <span className="text-[10px] text-slate-500 uppercase font-mono block font-semibold">
              Final Grade
            </span>
            <span className="text-3xl font-black text-blue-400">{result.percentage}%</span>
            <span className="text-xs text-slate-400 font-mono block mt-0.5">
              {result.obtainedMarks} / {result.totalMarks} Marks
            </span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center font-mono">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Total Marks
            </span>
            <span className="text-lg font-bold text-slate-100">{result.totalMarks}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Obtained Marks
            </span>
            <span className="text-lg font-bold text-emerald-400">{result.obtainedMarks}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Correct MCQs
            </span>
            <span className="text-lg font-bold text-emerald-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {result.correctAnswers}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-sans font-semibold">
              Status
            </span>
            <span className="text-xs font-bold text-blue-400 mt-1 block">{result.evaluationStatus}</span>
          </div>
        </div>
      </Card>

      {/* Detailed Question Breakdown */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" />
          Question Breakdown & Evaluation Breakdown
        </h2>

        <div className="space-y-4">
          {result.questionBreakdown.map((item, idx) => (
            <Card key={idx} variant="bordered" className="p-6 border-slate-800 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-blue-400 font-bold block">
                    Question {idx + 1}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-100">{item.questionText}</h3>
                </div>

                <div className="text-right shrink-0">
                  <Badge variant={item.evaluationType === 'AI Evaluated' ? 'info' : 'success'}>
                    {item.evaluationType}
                  </Badge>
                  <span className="text-sm font-bold text-white block mt-1">
                    {item.finalMarks} / {item.maxMarks} Marks
                  </span>
                </div>
              </div>

              {/* Student Answer */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">
                  Student Response:
                </span>
                <p className="text-slate-200 leading-relaxed font-sans">{item.studentAnswer}</p>
              </div>

              {/* Feedback */}
              {(item.aiFeedback || item.adminFeedback) && (
                <div className="p-4 rounded-lg bg-blue-950/20 border border-blue-800/40 text-xs space-y-2">
                  <span className="text-[10px] uppercase font-mono text-blue-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Evaluator Feedback & Insights:
                  </span>
                  {item.aiFeedback && (
                    <p className="text-slate-300 leading-relaxed italic">
                      <strong>AI Suggestion:</strong> {item.aiFeedback}
                    </p>
                  )}
                  {item.adminFeedback && (
                    <p className="text-slate-200 leading-relaxed font-medium">
                      <strong>Instructor Note:</strong> {item.adminFeedback}
                    </p>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* Security Privacy Notice */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-500">
        <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-slate-400" />
        This report is issued by the PS012 Automated Evaluation Engine. Internal AI system prompts and API keys remain protected and unexposed.
      </div>
    </motion.div>
  );
}
