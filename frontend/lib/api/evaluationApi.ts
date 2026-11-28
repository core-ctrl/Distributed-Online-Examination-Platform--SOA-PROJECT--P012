import { apiFetch } from './client';
import { Submission, SubjectiveEvaluationItem, AuditLog } from '@/lib/types';
import { MOCK_SUBMISSIONS, MOCK_RESULTS, MOCK_AUDIT_LOGS } from '@/lib/mock-data';

export interface EvaluationQueueItem {
  id: string;
  submissionId: string;
  studentName: string;
  studentId: string;
  examTitle: string;
  questionId: string;
  questionText: string;
  studentAnswer: string;
  referenceAnswer?: string;
  keyConcepts?: string[];
  maxMarks: number;
  aiSuggestedMarks: number;
  finalMarks: number;
  aiFeedback?: string;
  status: 'EVALUATING' | 'AI_EVALUATED' | 'MANUALLY_REVIEWED' | 'COMPLETED';
}

export const evaluationApi = {
  // GET /api/v1/evaluations (Queue view for Admin)
  async getEvaluationQueue(): Promise<EvaluationQueueItem[]> {
    try {
      return await apiFetch<EvaluationQueueItem[]>('/api/v1/evaluations');
    } catch {
      const items: EvaluationQueueItem[] = [];
      const res = MOCK_RESULTS['RES-801'];
      if (res && res.questionBreakdown) {
        res.questionBreakdown.forEach((q) => {
          items.push({
            id: `eval-${q.questionId}`,
            submissionId: res.submissionId,
            studentName: res.studentName,
            studentId: res.studentId,
            examTitle: res.examTitle,
            questionId: q.questionId,
            questionText: q.questionText,
            studentAnswer: q.studentAnswer,
            referenceAnswer: q.referenceAnswer,
            keyConcepts: q.keyConcepts,
            maxMarks: q.maxMarks,
            aiSuggestedMarks: q.aiSuggestedMarks ?? q.finalMarks ?? 0,
            finalMarks: q.finalMarks ?? 0,
            aiFeedback: q.aiFeedback,
            status: res.evaluationStatus as any,
          });
        });
      }
      return items;
    }
  },

  // POST /api/v1/evaluations/{submissionId}/override (Admin Mark Override)
  async overrideEvaluation(payload: {
    submissionId: string;
    questionId: string;
    finalMarks: number;
    adminFeedback: string;
    status: 'MANUALLY_REVIEWED' | 'COMPLETED';
    adminName: string;
  }): Promise<{ message: string; auditLog: AuditLog }> {
    try {
      return await apiFetch<{ message: string; auditLog: AuditLog }>(
        `/api/v1/evaluations/${payload.submissionId}/override`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
    } catch {
      const res = MOCK_RESULTS['RES-801'];
      let prevMarks = 0;
      if (res) {
        res.evaluationStatus = payload.status;
        const q = res.questionBreakdown.find((item) => item.questionId === payload.questionId);
        if (q) {
          prevMarks = q.finalMarks ?? q.aiSuggestedMarks ?? 0;
          q.finalMarks = payload.finalMarks;
          q.adminFeedback = payload.adminFeedback;
          q.evaluationType = 'Manually Reviewed';
        }
      }

      const newLog: AuditLog = {
        id: `log-${Date.now()}`,
        submissionId: payload.submissionId,
        adminName: payload.adminName,
        action: 'RESULT_OVERRIDDEN',
        previousMarks: prevMarks,
        newMarks: payload.finalMarks,
        timestamp: new Date().toISOString(),
        notes: payload.adminFeedback || `Updated question score to ${payload.finalMarks}`,
      };
      MOCK_AUDIT_LOGS.unshift(newLog);

      return {
        message: 'Evaluation updated and audit log recorded.',
        auditLog: newLog,
      };
    }
  },
};
