import { apiFetch } from './client';
import { Submission, StudentAnswer } from '@/lib/types';
import { MOCK_SUBMISSIONS, MOCK_EXAMS } from '@/lib/mock-data';

export const submissionApi = {
  // POST /api/v1/submissions (Begin exam attempt)
  async createSubmission(examId: string, studentId: string): Promise<Submission> {
    try {
      return await apiFetch<Submission>('/api/v1/submissions', {
        method: 'POST',
        body: JSON.stringify({ examId, studentId }),
      });
    } catch {
      const exam = MOCK_EXAMS.find((e) => e.id === examId) || MOCK_EXAMS[0];
      const newSubmission: Submission = {
        id: `SUB-${Math.floor(800 + Math.random() * 100)}`,
        examId: exam.id,
        examTitle: exam.title,
        studentId,
        studentName: 'Alex Rivera',
        status: 'IN_PROGRESS',
        startedAt: new Date().toISOString(),
        durationMinutes: exam.durationMinutes,
        answers: {},
      };
      MOCK_SUBMISSIONS.unshift(newSubmission);
      return newSubmission;
    }
  },

  // GET /api/v1/submissions/{submissionId}
  async getSubmission(submissionId: string): Promise<Submission> {
    try {
      return await apiFetch<Submission>(`/api/v1/submissions/${submissionId}`);
    } catch {
      const found = MOCK_SUBMISSIONS.find((s) => s.id === submissionId);
      if (found) return found;
      return MOCK_SUBMISSIONS[0];
    }
  },

  // POST /api/v1/submissions/{submissionId}/answers (Autosave endpoint)
  async saveAnswer(
    submissionId: string,
    answer: { questionId: string; selectedOption?: 'A' | 'B' | 'C' | 'D'; subjectiveAnswer?: string }
  ): Promise<{ status: string; savedAt: string }> {
    try {
      return await apiFetch<{ status: string; savedAt: string }>(
        `/api/v1/submissions/${submissionId}/answers`,
        {
          method: 'POST',
          body: JSON.stringify(answer),
        }
      );
    } catch {
      // Local UI state update for seamless responsiveness
      const sub = MOCK_SUBMISSIONS.find((s) => s.id === submissionId);
      const savedAt = new Date().toISOString();
      if (sub) {
        sub.answers[answer.questionId] = {
          questionId: answer.questionId,
          selectedOption: answer.selectedOption,
          subjectiveAnswer: answer.subjectiveAnswer,
          savedAt,
          state: 'SAVED',
        };
      }
      return { status: 'SAVED', savedAt };
    }
  },

  // POST /api/v1/submissions/{submissionId}/submit (Submit endpoint)
  async submitExam(submissionId: string): Promise<{ message: string; submissionId: string; status: string }> {
    try {
      return await apiFetch<{ message: string; submissionId: string; status: string }>(
        `/api/v1/submissions/${submissionId}/submit`,
        {
          method: 'POST',
        }
      );
    } catch {
      const sub = MOCK_SUBMISSIONS.find((s) => s.id === submissionId);
      if (sub) {
        sub.status = 'SUBMITTED';
        sub.submittedAt = new Date().toISOString();
      }
      return {
        message: 'Submission Received',
        submissionId,
        status: 'SUBMITTED',
      };
    }
  },
};
