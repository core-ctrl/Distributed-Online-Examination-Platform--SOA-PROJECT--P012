'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, ShieldCheck, Clock, Award, Sparkles, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { examApi } from '@/lib/api/examApi';
import { EvaluationMode } from '@/lib/types';

export default function CreateExamPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [totalMarks, setTotalMarks] = useState(50);
  const [startTime, setStartTime] = useState('2026-09-20T10:00');
  const [endTime, setEndTime] = useState('2026-09-25T23:59');

  // AI Evaluation Control (Required by Prompt)
  const [aiEvaluationEnabled, setAiEvaluationEnabled] = useState(true);
  const [evaluationMode, setEvaluationMode] = useState<EvaluationMode>('AI_ASSISTED');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter an Examination Title.');
      return;
    }

    setIsLoading(true);
    try {
      const created = await examApi.createExam({
        title,
        description,
        durationMinutes: Number(durationMinutes),
        totalMarks: Number(totalMarks),
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        status: 'ACTIVE',
        evaluationMode,
        aiEvaluationEnabled,
      });

      router.push(`/admin/exams/${created.id}/builder`);
    } catch (err: any) {
      setError(err.message || 'Failed to create exam record.');
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <button
        onClick={() => router.back()}
        className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Exam Directory
      </button>

      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-400" />
          Configure New Examination
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Set up exam metadata, time limits, scoring system, and AI Evaluation Engine rules.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card variant="default" className="p-8 border-slate-800 space-y-6">
          <Input
            label="Exam Title"
            placeholder="e.g. PS012: Java & Object-Oriented Architecture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={error || undefined}
          />

          <Textarea
            label="Examination Description & Scope"
            placeholder="Detailed instructions and topics covered for students..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Duration (Minutes)"
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              icon={<Clock className="w-4 h-4" />}
            />
            <Input
              label="Total Marks"
              type="number"
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              icon={<Award className="w-4 h-4" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start Time"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Input
              label="End Time"
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>

          {/* AI EVALUATION CONTROL PANEL (Explicit Requirement from Prompt) */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  AI Evaluation Engine Configuration
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Controls whether Groq / LLM Service is enabled for evaluating subjective questions.
                </p>
              </div>

              {/* Explicit Toggle Switch UI */}
              <button
                type="button"
                onClick={() => setAiEvaluationEnabled(!aiEvaluationEnabled)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all ${
                  aiEvaluationEnabled
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                <span>AI Evaluation</span>
                <span className="font-mono">{aiEvaluationEnabled ? '[ ON ]' : '[ OFF ]'}</span>
              </button>
            </div>

            {/* Evaluation Method Radios */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <label
                onClick={() => setEvaluationMode('MANUAL')}
                className={`p-3 rounded-lg border text-xs font-medium cursor-pointer transition-all flex items-center gap-2 ${
                  evaluationMode === 'MANUAL'
                    ? 'bg-blue-600/20 border-blue-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="mode"
                  checked={evaluationMode === 'MANUAL'}
                  onChange={() => setEvaluationMode('MANUAL')}
                  className="hidden"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-current" />
                <span>Manual Only</span>
              </label>

              <label
                onClick={() => setEvaluationMode('AI_ASSISTED')}
                className={`p-3 rounded-lg border text-xs font-medium cursor-pointer transition-all flex items-center gap-2 ${
                  evaluationMode === 'AI_ASSISTED'
                    ? 'bg-blue-600/20 border-blue-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="mode"
                  checked={evaluationMode === 'AI_ASSISTED'}
                  onChange={() => setEvaluationMode('AI_ASSISTED')}
                  className="hidden"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-current" />
                <span>AI Assisted</span>
              </label>

              <label
                onClick={() => setEvaluationMode('AUTOMATIC')}
                className={`p-3 rounded-lg border text-xs font-medium cursor-pointer transition-all flex items-center gap-2 ${
                  evaluationMode === 'AUTOMATIC'
                    ? 'bg-blue-600/20 border-blue-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="mode"
                  checked={evaluationMode === 'AUTOMATIC'}
                  onChange={() => setEvaluationMode('AUTOMATIC')}
                  className="hidden"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-current" />
                <span>Automatic</span>
              </label>
            </div>

            <p className="text-[10px] text-amber-400/90 italic bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
              Note: AI evaluation is explicitly controlled by admin configurations and communicates strictly via Spring Boot Evaluation Service endpoints.
            </p>
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="font-bold">
              <span>Save & Proceed to Question Builder</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </form>
    </motion.div>
  );
}
