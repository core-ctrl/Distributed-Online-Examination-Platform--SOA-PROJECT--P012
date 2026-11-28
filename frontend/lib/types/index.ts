export type UserRole = 'STUDENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  role: UserRole;
  avatarUrl?: string;
}

export type ExamStatus = 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'DRAFT';
export type EvaluationMode = 'AUTOMATIC' | 'AI_ASSISTED' | 'MANUAL';

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface Question {
  id: string;
  examId: string;
  type: 'MCQ' | 'SUBJECTIVE';
  questionText: string;
  marks: number;
  options?: QuestionOption[];
  correctOption?: 'A' | 'B' | 'C' | 'D'; // Admin only view
  referenceAnswer?: string; // Admin view / reference answer
  keyConcepts?: string[];
  evaluationInstructions?: string;
  evaluationMode?: EvaluationMode;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  startTime: string;
  endTime: string;
  status: ExamStatus;
  evaluationMode: EvaluationMode;
  aiEvaluationEnabled: boolean;
  questions?: Question[];
}

export type AnswerSaveState = 'SAVING' | 'SAVED' | 'ERROR';

export interface StudentAnswer {
  questionId: string;
  selectedOption?: 'A' | 'B' | 'C' | 'D';
  subjectiveAnswer?: string;
  savedAt?: string;
  state?: AnswerSaveState;
}

export type SubmissionStatus =
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'EVALUATING'
  | 'AI_EVALUATED'
  | 'MANUALLY_REVIEWED'
  | 'COMPLETED';

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  status: SubmissionStatus;
  submittedAt?: string;
  startedAt: string;
  durationMinutes: number;
  answers: Record<string, StudentAnswer>;
}

export interface SubjectiveEvaluationItem {
  questionId: string;
  questionText: string;
  studentAnswer: string;
  referenceAnswer?: string;
  keyConcepts?: string[];
  maxMarks: number;
  aiSuggestedMarks?: number;
  aiFeedback?: string;
  finalMarks?: number;
  adminFeedback?: string;
  evaluationType: 'AI Evaluated' | 'Manually Reviewed' | 'Automatic';
}

export interface Result {
  id: string;
  submissionId: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredCount: number;
  evaluationStatus: SubmissionStatus;
  evaluatedDate: string;
  questionBreakdown: SubjectiveEvaluationItem[];
}

export type AuditAction =
  | 'AI_EVALUATION_CREATED'
  | 'AI_EVALUATION_APPROVED'
  | 'ADMIN_CHANGED_AI_MARKS'
  | 'MANUAL_EVALUATION_CREATED'
  | 'RESULT_OVERRIDDEN';

export interface AuditLog {
  id: string;
  submissionId: string;
  adminName: string;
  action: AuditAction;
  previousMarks?: number;
  newMarks: number;
  timestamp: string;
  notes?: string;
}

export interface ServiceHealth {
  name: string;
  serviceId: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  port: number;
  instances: number;
  latencyMs: number;
  eurekaStatus: 'REGISTERED' | 'UNREGISTERED';
  gatewayRoute: string;
}

export interface AdminDashboardStats {
  totalStudents: number;
  totalExams: number;
  activeExams: number;
  totalSubmissions: number;
  pendingEvaluations: number;
  completedEvaluations: number;
  averageScore: number;
}
