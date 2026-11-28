'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Send,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { examApi } from '@/lib/api/examApi';
import { submissionApi } from '@/lib/api/submissionApi';
import { authApi } from '@/lib/api/authApi';
import { Exam, Question, StudentAnswer, AnswerSaveState } from '@/lib/types';
import { formatTimeRemaining } from '@/lib/utils';

export default function ExamAttemptPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const examId = params.examId as string;
  const submissionId = searchParams.get('submissionId') || `SUB-${examId}-801`;

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Answers Map: questionId -> StudentAnswer
  const [answers, setAnswers] = useState<Record<string, StudentAnswer>>({});
  const [autosaveState, setAutosaveState] = useState<AnswerSaveState>('SAVED');

  // Timer
  const [secondsRemaining, setSecondsRemaining] = useState<number>(45 * 60);

  // Modals & Overlay States
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postSubmitStage, setPostSubmitStage] = useState<'IDLE' | 'RECEIVED' | 'EVALUATING'>('IDLE');

  const [isLoading, setIsLoading] = useState(true);
  const autosaveDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Load Exam and Question Metadata
  useEffect(() => {
    async function initExamAttempt() {
      try {
        const examData = await examApi.getExamById(examId);
        setExam(examData);
        const qList = examData.questions || [];
        setQuestions(qList);
        setSecondsRemaining(examData.durationMinutes * 60);

        // Preload existing submission if any
        try {
          const existingSub = await submissionApi.getSubmission(submissionId);
          if (existingSub && existingSub.answers) {
            setAnswers(existingSub.answers);
          }
        } catch {
          // fresh attempt
        }
      } catch (err) {
        console.error('Failed to initialize attempt:', err);
      } finally {
        setIsLoading(false);
      }
    }
    initExamAttempt();
  }, [examId, submissionId]);

  // Live Timer Countdown
  useEffect(() => {
    if (isLoading || postSubmitStage !== 'IDLE') return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalSubmit(); // Auto-submit when timer expires
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoading, postSubmitStage]);

  // Trigger Answer Save to Spring Boot API Gateway
  const handleAnswerChange = (
    qId: string,
    update: { selectedOption?: 'A' | 'B' | 'C' | 'D'; subjectiveAnswer?: string }
  ) => {
    setAutosaveState('SAVING');

    const updatedAnswer: StudentAnswer = {
      questionId: qId,
      selectedOption: update.selectedOption ?? answers[qId]?.selectedOption,
      subjectiveAnswer: update.subjectiveAnswer ?? answers[qId]?.subjectiveAnswer,
      state: 'SAVING',
    };

    setAnswers((prev) => ({
      ...prev,
      [qId]: updatedAnswer,
    }));

    // Debounced API call to POST /api/v1/submissions/{submissionId}/answers
    if (autosaveDebounceRef.current) clearTimeout(autosaveDebounceRef.current);

    autosaveDebounceRef.current = setTimeout(async () => {
      try {
        await submissionApi.saveAnswer(submissionId, {
          questionId: qId,
          selectedOption: updatedAnswer.selectedOption,
          subjectiveAnswer: updatedAnswer.subjectiveAnswer,
        });

        setAnswers((prev) => ({
          ...prev,
          [qId]: { ...prev[qId], state: 'SAVED', savedAt: new Date().toISOString() },
        }));
        setAutosaveState('SAVED');
      } catch (err) {
        setAutosaveState('ERROR');
        setAnswers((prev) => ({
          ...prev,
          [qId]: { ...prev[qId], state: 'ERROR' },
        }));
      }
    }, 600);
  };

  const handleClearAnswer = (qId: string) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
    setAutosaveState('SAVING');
    submissionApi
      .saveAnswer(submissionId, { questionId: qId, selectedOption: undefined, subjectiveAnswer: '' })
      .then(() => setAutosaveState('SAVED'))
      .catch(() => setAutosaveState('ERROR'));
  };

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).filter(
    (key) => answers[key]?.selectedOption !== undefined || (answers[key]?.subjectiveAnswer?.trim()?.length || 0) > 0
  ).length;
  const unansweredCount = Math.max(0, questions.length - answeredCount);
  const progressPercentage = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  // Final Submission Handler
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      await submissionApi.submitExam(submissionId);
      setIsSubmitModalOpen(false);

      // Trigger multi-stage post-submission state presentation required by prompt
      setPostSubmitStage('RECEIVED');

      setTimeout(() => {
        setPostSubmitStage('EVALUATING');
      }, 2500);
    } catch (err) {
      console.error('Submission failed:', err);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 font-mono">
        <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mb-4" />
        Initializing distraction-free examination workspace...
      </div>
    );
  }

  // Post Submission Overlay Screen
  if (postSubmitStage !== 'IDLE') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl"
        >
          {postSubmitStage === 'RECEIVED' ? (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Submission Received</h2>
              <p className="text-xs text-slate-400">
                Your examination responses have been stored securely in the Spring Boot database.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center mx-auto text-blue-400">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Evaluation in Progress</h2>
              <p className="text-xs text-slate-400">
                The PS012 Automated Evaluation Engine is reviewing your subjective and objective responses.
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => router.push(`/student/results/RES-801`)}
                  variant="primary"
                  className="w-full font-bold"
                >
                  View Evaluation Status
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Distraction-Free Header */}
      <header className="bg-slate-900/95 border-b border-slate-800 px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
            P
          </div>
          <div>
            <h1 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
              {exam?.title}
            </h1>
            <span className="text-[10px] text-slate-400 font-mono block">
              SubID: {submissionId}
            </span>
          </div>
        </div>

        {/* Header Right: Timer, Autosave, Submit */}
        <div className="flex items-center gap-6">
          {/* Autosave Status Indicator */}
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono">
            {autosaveState === 'SAVING' && (
              <span className="text-amber-400 flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </span>
            )}
            {autosaveState === 'SAVED' && (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
            {autosaveState === 'ERROR' && (
              <span className="text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Unable to save
              </span>
            )}
          </div>

          {/* Timer Display */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm ${
              secondsRemaining < 300
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 animate-pulse'
                : 'bg-slate-950 border-slate-800 text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-blue-400" />
            <span className="font-bold">{formatTimeRemaining(secondsRemaining)}</span>
          </div>

          {/* Submit Action */}
          <Button
            onClick={() => setIsSubmitModalOpen(true)}
            variant="danger"
            size="sm"
            className="font-bold shadow-rose-600/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Exam</span>
          </Button>
        </div>
      </header>

      {/* Progress Bar Header */}
      <div className="bg-slate-900/60 px-6 py-2 border-b border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3 w-full max-w-md">
          <span className="font-mono text-[11px] whitespace-nowrap">
            Progress: {answeredCount} / {questions.length} Answered ({Math.round(progressPercentage)}%)
          </span>
          <Progress value={progressPercentage} size="sm" color="blue" />
        </div>
        <span className="font-mono text-[11px] hidden md:inline-block">
          No answer key exposed during examination
        </span>
      </div>

      {/* Main Examination Layout: Left Sidebar + Center Question */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Question Navigator Drawer */}
        <aside className="w-full md:w-64 bg-slate-900/40 border-r border-slate-800 p-4 flex flex-col justify-between shrink-0">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-blue-400" />
              Question Palette
            </h3>

            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isAnswered =
                  answers[q.id]?.selectedOption !== undefined ||
                  (answers[q.id]?.subjectiveAnswer?.trim()?.length || 0) > 0;
                const isCurrent = idx === currentIdx;

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center relative ${
                      isCurrent
                        ? 'ring-2 ring-blue-500 bg-blue-600 text-white shadow-lg'
                        : isAnswered
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    <span className="text-[9px] font-mono opacity-80">{q.type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Palette Legend */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2 text-[11px] font-medium text-slate-400 mt-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-blue-600 ring-1 ring-blue-400" />
              <span>Current Question</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/40" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-950 border border-slate-800" />
              <span>Unanswered ({unansweredCount})</span>
            </div>
          </div>
        </aside>

        {/* Center Active Question Workspace */}
        <main className="flex-1 p-6 lg:p-10 overflow-y-auto flex flex-col justify-between space-y-6">
          {currentQuestion ? (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              {/* Question Header Card */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-blue-400 font-bold">
                  Question {currentIdx + 1} of {questions.length} • {currentQuestion.type} ({currentQuestion.marks} Marks)
                </span>

                <button
                  onClick={() => handleClearAnswer(currentQuestion.id)}
                  className="text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear Answer
                </button>
              </div>

              <Card variant="default" className="p-6">
                <h2 className="text-base md:text-lg font-semibold text-slate-900 leading-relaxed">
                  {currentQuestion.questionText}
                </h2>
              </Card>

              {/* Question Answer Interface */}
              {currentQuestion.type === 'MCQ' ? (
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                    Select One Option:
                  </span>
                  {currentQuestion.options?.map((opt) => {
                    const isSelected = answers[currentQuestion.id]?.selectedOption === opt.key;
                    return (
                      <button
                        key={opt.key}
                        onClick={() =>
                          handleAnswerChange(currentQuestion.id, { selectedOption: opt.key })
                        }
                        className={`w-full p-4 rounded-xl text-left border text-sm font-medium transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-secondary/10 border-secondary text-secondary shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                              isSelected ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span>{opt.text}</span>
                        </div>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <Textarea
                    label="Subjective / Descriptive Response"
                    placeholder="Provide your detailed answer here. Focus on key terminology, architecture, and clear logic..."
                    value={answers[currentQuestion.id]?.subjectiveAnswer || ''}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestion.id, { subjectiveAnswer: e.target.value })
                    }
                    maxCharacters={2000}
                    className="min-h-[220px]"
                  />
                  <p className="text-[11px] text-slate-400 italic">
                    Your subjective response will be evaluated by the AI Engine and reviewed by the course instructor.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-slate-400 font-mono">No active question selected.</div>
          )}

          {/* Bottom Navigation Buttons */}
          <div className="max-w-3xl mx-auto w-full pt-6 border-t border-slate-800/80 flex items-center justify-between">
            <Button
              onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              variant="outline"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </Button>

            <span className="text-xs text-slate-400 font-mono">
              Q{currentIdx + 1} / {questions.length}
            </span>

            {currentIdx < questions.length - 1 ? (
              <Button
                onClick={() => setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))}
                variant="primary"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={() => setIsSubmitModalOpen(true)} variant="success">
                <span>Review & Submit</span>
                <Send className="w-4 h-4" />
              </Button>
            )}
          </div>
        </main>
      </div>

      {/* Submission Confirmation Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Confirm Examination Submission"
        description="Are you sure you want to finalize your submission? You will not be able to modify your answers afterwards."
      >
        <div className="space-y-4 my-4">
          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono">
            <div>
              <span className="text-[10px] text-slate-500 uppercase block font-sans">Answered</span>
              <span className="text-lg font-bold text-emerald-400">{answeredCount}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase block font-sans">Unanswered</span>
              <span className="text-lg font-bold text-rose-400">{unansweredCount}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase block font-sans font-medium">Time Left</span>
              <span className="text-base font-bold text-blue-400">
                {formatTimeRemaining(secondsRemaining)}
              </span>
            </div>
          </div>

          {unansweredCount > 0 && (
            <p className="text-xs text-amber-400 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
              Warning: You have {unansweredCount} unanswered questions remaining.
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setIsSubmitModalOpen(false)}>
              Continue Exam
            </Button>
            <Button
              onClick={handleFinalSubmit}
              isLoading={isSubmitting}
              variant="danger"
              className="font-bold shadow-rose-600/30"
            >
              Confirm Final Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
