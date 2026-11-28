import { apiFetch } from './client';
import { Result } from '@/lib/types';
import { MOCK_RESULTS } from '@/lib/mock-data';

export const resultApi = {
  // GET /api/v1/results/{resultId}
  async getResultById(resultId: string): Promise<Result> {
    try {
      return await apiFetch<Result>(`/api/v1/results/${resultId}`);
    } catch {
      if (MOCK_RESULTS[resultId]) {
        return MOCK_RESULTS[resultId];
      }
      return MOCK_RESULTS['RES-801'];
    }
  },

  // GET /api/v1/results/student/{studentId}
  async getStudentResults(studentId: string): Promise<Result[]> {
    try {
      return await apiFetch<Result[]>(`/api/v1/results/student/${studentId}`);
    } catch {
      return Object.values(MOCK_RESULTS);
    }
  },
};
