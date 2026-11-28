'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { HelpCircle, Plus, CheckCircle2, Sparkles, BookOpen, Trash2, ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { examApi } from '@/lib/api/examApi';
import { Question, Exam, EvaluationMode } from '@/lib/types';

export default function QuestionBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const examId = params.examId as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  // New Question Form State
  const [qType, setQType] = useState<'MCQ' | 'SUBJECTIVE'>('MCQ');
  const [qText, setQText] = useState('');
  const [marks, setMarks] = useState(5);

  // MCQ Specific
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState<'A' | 'B' | 'C' | 'D'>('A');

  // Subjective Specific
  const [refAnswer, setRefAnswer] = useState('');
  const [keyConceptsText, setKeyConceptsText] = useState('');
  const [evalInstructions, setEvalInstructions] = useState('');
  const [evalMode, setEvalMode] = useState<EvaluationMode>('AI_ASSISTED');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadExam() {
      try {
        const data = await examApi.getExamById(examId);
        setExam(data);
        setQuestions(data.questions || []);
      } finally {
        setIsLoading(false);
      }
    }
    if (examId) loadExam();
  }, [examId]);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;

    setIsSubmitting(true);
    try {
      const conceptsArray = keyConceptsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const newQ = await examApi.addQuestion(examId, {
        type: qType,
        questionText: qText,
        marks: Number(marks),
        options:
          qType === 'MCQ'
            ? [
                { key: 'A', text: optA || 'Option A' },
                { key: 'B', text: optB || 'Option B' },
                { key: 'C', text: optC || 'Option C' },
                { key: 'D', text: optD || 'Option D' },
              ]
            : undefined,
        correctOption: qType === 'MCQ' ? correctOpt : undefined,
        referenceAnswer: qType === 'SUBJECTIVE' ? refAnswer : undefined,
        keyConcepts: qType === 'SUBJECTIVE' ? conceptsArray : undefined,
        evaluationInstructions: qType === 'SUBJECTIVE' ? evalInstructions : undefined,
        evaluationMode: evalMode,
      });

      setQuestions((prev) => [...prev, newQ]);

      // Reset Form
      setQText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setRefAnswer('');
      setKeyConceptsText('');
      setEvalInstructions('');
    } catch (err) {
      console.error('Failed to add question:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400 font-mono">
        Loading Question Builder for Exam {examId}...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => router.push('/admin/exams')}
        className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Exam Directory
      </button>

      {/* Exam Context Banner */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-blue-400">EXAM BUILDER • ID: {exam?.id}</span>
          <h1 className="text-2xl font-extrabold text-white mt-1">{exam?.title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">{exam?.description}</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px]">TOTAL QUESTIONS</span>
            <span className="font-bold text-white text-sm">{questions.length}</span>
          </div>
          <div className="pl-3 border-l border-slate-800">
            <span className="text-slate-500 block text-[10px]">TOTAL MARKS</span>
            <span className="font-bold text-blue-400 text-sm">{exam?.totalMarks}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Question Construction Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card variant="default" className="p-6 border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" />
                Add New Question
              </h2>

              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setQType('MCQ')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    qType === 'MCQ' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  MCQ Question
                </button>
                <button
                  type="button"
                  onClick={() => setQType('SUBJECTIVE')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    qType === 'SUBJECTIVE' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Subjective Question
                </button>
              </div>
            </div>

            <form onSubmit={handleAddQuestion} className="space-y-4">
              <Textarea
                label="Question Prompt"
                placeholder="Enter the question text clearly..."
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="min-h-[100px]"
              />

              <div className="w-36">
                <Input
                  label="Marks Allocated"
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(Number(e.target.value))}
                />
              </div>

              {/* MCQ Fields */}
              {qType === 'MCQ' ? (
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                    Multiple Choice Options:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="Option A" value={optA} onChange={(e) => setOptA(e.target.value)} />
                    <Input label="Option B" value={optB} onChange={(e) => setOptB(e.target.value)} />
                    <Input label="Option C" value={optC} onChange={(e) => setOptC(e.target.value)} />
                    <Input label="Option D" value={optD} onChange={(e) => setOptD(e.target.value)} />
                  </div>

                  <div className="w-48">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Correct Option
                    </label>
                    <select
                      value={correctOpt}
                      onChange={(e) => setCorrectOpt(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-lg text-sm p-2.5 focus:outline-none focus:border-blue-500"
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                </div>
              ) : (
                /* Subjective Fields */
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <Textarea
                    label="Reference Answer / Expected Solution"
                    placeholder="Provide the benchmark answer for AI evaluation comparison..."
                    value={refAnswer}
                    onChange={(e) => setRefAnswer(e.target.value)}
                    className="min-h-[120px]"
                  />

                  <Input
                    label="Key Concepts & Keywords (Comma Separated)"
                    placeholder="Method Overriding, Dynamic Binding, Polymorphism..."
                    value={keyConceptsText}
                    onChange={(e) => setKeyConceptsText(e.target.value)}
                  />

                  <Textarea
                    label="AI Evaluation Instructions"
                    placeholder="Instructions for scoring criteria e.g. Award 10/10 if both definition and code example are present..."
                    value={evalInstructions}
                    onChange={(e) => setEvalInstructions(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <Button type="submit" variant="success" isLoading={isSubmitting} className="font-bold">
                  <Plus className="w-4 h-4" />
                  <span>Save Question to Exam</span>
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Col: Existing Questions Preview */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center justify-between">
            <span>Configured Questions ({questions.length})</span>
            <span className="text-xs text-slate-400 font-mono">Exam Palette</span>
          </h2>

          {questions.length === 0 ? (
            <Card variant="bordered" className="p-8 text-center text-slate-400 text-xs">
              No questions added yet. Use the form to add MCQ or Subjective questions.
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <Card key={q.id} variant="bordered" className="p-4 space-y-2 border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-blue-400 font-bold">Q{idx + 1} • {q.type}</span>
                    <Badge variant="default">{q.marks} Marks</Badge>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 line-clamp-2">{q.questionText}</p>
                  {q.type === 'MCQ' && (
                    <span className="text-[10px] text-emerald-400 font-mono block">Correct: Option {q.correctOption}</span>
                  )}
                  {q.type === 'SUBJECTIVE' && q.keyConcepts && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {q.keyConcepts.map((kc, i) => (
                        <span key={i} className="text-[9px] bg-slate-950 px-2 py-0.5 rounded text-slate-400 border border-slate-800">
                          {kc}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
