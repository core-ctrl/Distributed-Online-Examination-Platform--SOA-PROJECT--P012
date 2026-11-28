import { apiFetch } from './client';
import { Exam, Question } from '@/lib/types';
import { MOCK_EXAMS, MOCK_QUESTIONS } from '@/lib/mock-data';

export const examApi = {
  // GET /api/v1/exams
  async getExams(): Promise<Exam[]> {
    try {
      return await apiFetch<Exam[]>('/api/v1/exams');
    } catch {
      return MOCK_EXAMS;
    }
  },

  // GET /api/v1/exams/{examId}
  async getExamById(examId: string): Promise<Exam> {
    try {
      return await apiFetch<Exam>(`/api/v1/exams/${examId}`);
    } catch {
      const found = MOCK_EXAMS.find((e) => e.id === examId);
      if (found) return found;
      return {
        ...MOCK_EXAMS[0],
        id: examId,
      };
    }
  },

  // POST /api/v1/exams (Admin Exam Creation)
  async createExam(examData: Partial<Exam>): Promise<Exam> {
    try {
      return await apiFetch<Exam>('/api/v1/exams', {
        method: 'POST',
        body: JSON.stringify(examData),
      });
    } catch {
      const newExam: Exam = {
        id: `EXAM-${Math.floor(100 + Math.random() * 900)}`,
        title: examData.title || 'Untitled Examination',
        description: examData.description || 'No description provided.',
        durationMinutes: examData.durationMinutes || 45,
        questionCount: examData.questions?.length || 0,
        totalMarks: examData.totalMarks || 50,
        startTime: examData.startTime || new Date().toISOString(),
        endTime: examData.endTime || new Date(Date.now() + 86400000 * 3).toISOString(),
        status: examData.status || 'ACTIVE',
        evaluationMode: examData.evaluationMode || 'AI_ASSISTED',
        aiEvaluationEnabled: examData.aiEvaluationEnabled ?? true,
        questions: examData.questions || [],
      };
      MOCK_EXAMS.unshift(newExam);
      return newExam;
    }
  },

  // POST /api/v1/exams/{examId}/questions (Question Builder)
  async addQuestion(examId: string, question: Partial<Question>): Promise<Question> {
    try {
      return await apiFetch<Question>(`/api/v1/exams/${examId}/questions`, {
        method: 'POST',
        body: JSON.stringify(question),
      });
    } catch {
      const newQuestion: Question = {
        id: `q-${Date.now()}`,
        examId,
        type: question.type || 'MCQ',
        questionText: question.questionText || '',
        marks: question.marks || 5,
        options: question.options,
        correctOption: question.correctOption,
        referenceAnswer: question.referenceAnswer,
        keyConcepts: question.keyConcepts,
        evaluationInstructions: question.evaluationInstructions,
        evaluationMode: question.evaluationMode || 'AI_ASSISTED',
      };
      MOCK_QUESTIONS.push(newQuestion);
      const targetExam = MOCK_EXAMS.find((e) => e.id === examId);
      if (targetExam) {
        if (!targetExam.questions) targetExam.questions = [];
        targetExam.questions.push(newQuestion);
        targetExam.questionCount = targetExam.questions.length;
      }
      return newQuestion;
    }
  },
};
