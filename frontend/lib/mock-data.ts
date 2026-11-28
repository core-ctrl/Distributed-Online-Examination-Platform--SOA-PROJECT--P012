import {
  User,
  Exam,
  Question,
  Submission,
  Result,
  ServiceHealth,
  AuditLog,
  AdminDashboardStats,
} from '@/lib/types';

export const MOCK_USERS: User[] = [
  {
    id: 'user-stu-1',
    name: 'Alex Rivera',
    email: 'student@ps012.edu',
    studentId: 'STU-2026-8819',
    role: 'STUDENT',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  },
  {
    id: 'user-adm-1',
    name: 'Dr. Eleanor Vance',
    email: 'admin@ps012.edu',
    role: 'ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
];

export const MOCK_QUESTIONS: Question[] = [
  {
    id: 'q-1',
    examId: 'EXAM-101',
    type: 'MCQ',
    questionText: 'Which Java concept allows a subclass to provide a specific implementation of a method that is already defined in its superclass?',
    marks: 5,
    options: [
      { key: 'A', text: 'Method Overloading' },
      { key: 'B', text: 'Method Overriding' },
      { key: 'C', text: 'Interface Abstraction' },
      { key: 'D', text: 'Encapsulation' },
    ],
    correctOption: 'B',
  },
  {
    id: 'q-2',
    examId: 'EXAM-101',
    type: 'MCQ',
    questionText: 'In Spring Boot Microservices, which annotations are commonly used for Service Discovery registration with Eureka?',
    marks: 5,
    options: [
      { key: 'A', text: '@EnableEurekaClient or @EnableDiscoveryClient' },
      { key: 'B', text: '@SpringBootGateway' },
      { key: 'C', text: '@RestController' },
      { key: 'D', text: '@ServiceDiscoveryMap' },
    ],
    correctOption: 'A',
  },
  {
    id: 'q-3',
    examId: 'EXAM-101',
    type: 'SUBJECTIVE',
    questionText: 'Explain Polymorphism in Java. Contrast Runtime Polymorphism with Compile-time Polymorphism, providing code-level examples.',
    marks: 10,
    referenceAnswer:
      'Polymorphism allows objects of different classes to be treated as instances of a common parent class. Compile-time polymorphism is achieved through method overloading (same method name, different parameters within the same class). Runtime polymorphism is achieved via method overriding (subclass redefines a method of its superclass), resolved dynamically at execution time via dynamic method dispatch.',
    keyConcepts: [
      'Method Overriding',
      'Runtime Dynamic Binding',
      'Method Overloading',
      'Parent Class Reference',
      'Child Object Instantiation',
    ],
    evaluationInstructions:
      'Award full points (10/10) if student identifies method overriding vs overloading and mentions dynamic binding. Deduct 2-3 points if code examples or core distinction is missing.',
    evaluationMode: 'AI_ASSISTED',
  },
  {
    id: 'q-4',
    examId: 'EXAM-101',
    type: 'SUBJECTIVE',
    questionText: 'Describe the role of an API Gateway in a Microservices Architecture and explain why JWT authentication is validated at the gateway level.',
    marks: 15,
    referenceAnswer:
      'The API Gateway acts as a single entry point for all incoming client traffic. It handles cross-cutting concerns such as request routing, rate limiting, SSL termination, and centralized JWT validation. Validating JWTs at the gateway level prevents unauthenticated requests from reaching downstream microservices, reducing compute load and enforcing uniform security.',
    keyConcepts: [
      'Single Entry Point',
      'Centralized JWT Validation',
      'Request Routing & Rate Limiting',
      'Security Isolation',
      'Zero-Trust Downstream Architecture',
    ],
    evaluationInstructions:
      'Look for key points on single entry point, rate limiting, and centralized JWT token verification. Check if security isolation for downstream microservices is highlighted.',
    evaluationMode: 'AI_ASSISTED',
  },
];

export const MOCK_EXAMS: Exam[] = [
  {
    id: 'EXAM-101',
    title: 'PS012: Java & Object-Oriented Architecture',
    description: 'Comprehensive examination covering Object-Oriented Programming, Polymorphism, Spring Framework, and Distributed Architecture.',
    durationMinutes: 45,
    questionCount: 4,
    totalMarks: 35,
    startTime: '2026-09-16T10:00:00Z',
    endTime: '2026-09-20T23:59:59Z',
    status: 'ACTIVE',
    evaluationMode: 'AI_ASSISTED',
    aiEvaluationEnabled: true,
    questions: MOCK_QUESTIONS,
  },
  {
    id: 'EXAM-102',
    title: 'Distributed Systems & Microservices Integration',
    description: 'Evaluates expertise in RESTful APIs, Spring Cloud Gateway, Service Discovery, and Resilience4j Fault Tolerance.',
    durationMinutes: 60,
    questionCount: 6,
    totalMarks: 50,
    startTime: '2026-09-18T14:00:00Z',
    endTime: '2026-09-22T23:59:59Z',
    status: 'UPCOMING',
    evaluationMode: 'AUTOMATIC',
    aiEvaluationEnabled: true,
  },
  {
    id: 'EXAM-103',
    title: 'Data Structures & Algorithm Complexity',
    description: 'Midterm assessment on binary trees, graph algorithms, asymptotic analysis, and dynamic programming.',
    durationMinutes: 30,
    questionCount: 5,
    totalMarks: 40,
    startTime: '2026-09-01T09:00:00Z',
    endTime: '2026-09-01T12:00:00Z',
    status: 'COMPLETED',
    evaluationMode: 'MANUAL',
    aiEvaluationEnabled: false,
  },
];

export const MOCK_SUBMISSIONS: Submission[] = [
  {
    id: 'SUB-801',
    examId: 'EXAM-101',
    examTitle: 'PS012: Java & Object-Oriented Architecture',
    studentId: 'STU-2026-8819',
    studentName: 'Alex Rivera',
    status: 'AI_EVALUATED',
    submittedAt: '2026-09-16T11:15:00Z',
    startedAt: '2026-09-16T10:30:00Z',
    durationMinutes: 45,
    answers: {
      'q-1': {
        questionId: 'q-1',
        selectedOption: 'B',
        state: 'SAVED',
        savedAt: '2026-09-16T10:35:12Z',
      },
      'q-2': {
        questionId: 'q-2',
        selectedOption: 'A',
        state: 'SAVED',
        savedAt: '2026-09-16T10:40:05Z',
      },
      'q-3': {
        questionId: 'q-3',
        subjectiveAnswer:
          'Polymorphism in Java enables parent interface references to point to child instances. Runtime polymorphism relies on method overriding where the JVM resolves method invocation at execution time based on the concrete object type. Compile-time polymorphism is achieved via method overloading.',
        state: 'SAVED',
        savedAt: '2026-09-16T10:58:30Z',
      },
      'q-4': {
        questionId: 'q-4',
        subjectiveAnswer:
          'The Spring Boot API Gateway serves as the centralized entry point for client applications. Validating JWT tokens at the gateway level ensures microservices do not waste processing cycles on unauthorized requests.',
        state: 'SAVED',
        savedAt: '2026-09-16T11:10:45Z',
      },
    },
  },
  {
    id: 'SUB-802',
    examId: 'EXAM-101',
    examTitle: 'PS012: Java & Object-Oriented Architecture',
    studentId: 'STU-2026-9042',
    studentName: 'Sophia Chen',
    status: 'EVALUATING',
    submittedAt: '2026-09-16T11:25:00Z',
    startedAt: '2026-09-16T10:45:00Z',
    durationMinutes: 45,
    answers: {},
  },
];

export const MOCK_RESULTS: Record<string, Result> = {
  'RES-801': {
    id: 'RES-801',
    submissionId: 'SUB-801',
    examId: 'EXAM-101',
    examTitle: 'PS012: Java & Object-Oriented Architecture',
    studentId: 'STU-2026-8819',
    studentName: 'Alex Rivera',
    totalMarks: 35,
    obtainedMarks: 30,
    percentage: 85.7,
    correctAnswers: 2,
    incorrectAnswers: 0,
    unansweredCount: 0,
    evaluationStatus: 'AI_EVALUATED',
    evaluatedDate: '2026-09-16T11:20:00Z',
    questionBreakdown: [
      {
        questionId: 'q-1',
        questionText: 'Which Java concept allows a subclass to provide a specific implementation of a method that is already defined in its superclass?',
        studentAnswer: 'Option B: Method Overriding',
        maxMarks: 5,
        finalMarks: 5,
        evaluationType: 'Automatic',
      },
      {
        questionId: 'q-2',
        questionText: 'In Spring Boot Microservices, which annotations are commonly used for Service Discovery registration with Eureka?',
        studentAnswer: 'Option A: @EnableEurekaClient or @EnableDiscoveryClient',
        maxMarks: 5,
        finalMarks: 5,
        evaluationType: 'Automatic',
      },
      {
        questionId: 'q-3',
        questionText: 'Explain Polymorphism in Java. Contrast Runtime Polymorphism with Compile-time Polymorphism.',
        studentAnswer:
          'Polymorphism in Java enables parent interface references to point to child instances. Runtime polymorphism relies on method overriding where the JVM resolves method invocation at execution time based on the concrete object type. Compile-time polymorphism is achieved via method overloading.',
        referenceAnswer:
          'Polymorphism allows objects of different classes to be treated as instances of a common parent class. Compile-time polymorphism is achieved through method overloading...',
        keyConcepts: ['Method Overriding', 'Runtime Dynamic Binding', 'Method Overloading'],
        maxMarks: 10,
        aiSuggestedMarks: 8,
        aiFeedback:
          'Excellent answer. Accurately explained method overriding vs overloading and runtime JVM dynamic binding. Minor deduction (2 pts) for omitting concrete syntax examples.',
        finalMarks: 8,
        adminFeedback: 'Approved AI evaluation. Clear conceptual understanding demonstrated.',
        evaluationType: 'AI Evaluated',
      },
      {
        questionId: 'q-4',
        questionText: 'Describe the role of an API Gateway in a Microservices Architecture and explain why JWT authentication is validated at the gateway level.',
        studentAnswer:
          'The Spring Boot API Gateway serves as the centralized entry point for client applications. Validating JWT tokens at the gateway level ensures microservices do not waste processing cycles on unauthorized requests.',
        referenceAnswer:
          'The API Gateway acts as a single entry point for all incoming client traffic. It handles request routing, rate limiting, SSL termination, and centralized JWT validation...',
        keyConcepts: ['Single Entry Point', 'Centralized JWT Validation', 'Security Isolation'],
        maxMarks: 15,
        aiSuggestedMarks: 12,
        aiFeedback:
          'Strong explanation of single entry point and microservice security isolation. Good coverage of JWT authentication benefits.',
        finalMarks: 12,
        adminFeedback: 'Well articulated.',
        evaluationType: 'AI Evaluated',
      },
    ],
  },
};

export const MOCK_SERVICES: ServiceHealth[] = [
  {
    name: 'Netflix Eureka Service Registry',
    serviceId: 'EUREKA-SERVER',
    status: 'UP',
    port: 8761,
    instances: 2,
    latencyMs: 4,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: 'eureka.discovery.internal',
  },
  {
    name: 'Spring Boot API Gateway',
    serviceId: 'API-GATEWAY',
    status: 'UP',
    port: 8080,
    instances: 3,
    latencyMs: 12,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: '/api/v1/**',
  },
  {
    name: 'JWT Auth Microservice',
    serviceId: 'AUTH-SERVICE',
    status: 'UP',
    port: 8081,
    instances: 2,
    latencyMs: 18,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: '/api/v1/auth/**',
  },
  {
    name: 'Exam Management Service',
    serviceId: 'EXAM-SERVICE',
    status: 'UP',
    port: 8082,
    instances: 2,
    latencyMs: 15,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: '/api/v1/exams/**',
  },
  {
    name: 'Submission & Answer Service',
    serviceId: 'SUBMISSION-SERVICE',
    status: 'UP',
    port: 8083,
    instances: 3,
    latencyMs: 22,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: '/api/v1/submissions/**',
  },
  {
    name: 'AI Evaluation Engine Service',
    serviceId: 'EVALUATION-SERVICE',
    status: 'UP',
    port: 8084,
    instances: 2,
    latencyMs: 350,
    eurekaStatus: 'REGISTERED',
    gatewayRoute: '/api/v1/evaluations/**',
  },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-101',
    submissionId: 'SUB-801',
    adminName: 'Dr. Eleanor Vance',
    action: 'AI_EVALUATION_APPROVED',
    previousMarks: 8,
    newMarks: 8,
    timestamp: '2026-09-16T11:20:14Z',
    notes: 'Approved AI suggested score for Question 3 (8/10).',
  },
  {
    id: 'log-102',
    submissionId: 'SUB-801',
    adminName: 'Dr. Eleanor Vance',
    action: 'ADMIN_CHANGED_AI_MARKS',
    previousMarks: 6,
    newMarks: 8,
    timestamp: '2026-09-16T11:21:45Z',
    notes: 'Overrode AI evaluation for Question 4 from 6 to 8 marks based on comprehensive student elaboration.',
  },
];

export const MOCK_DASHBOARD_STATS: AdminDashboardStats = {
  totalStudents: 1420,
  totalExams: 28,
  activeExams: 4,
  totalSubmissions: 3890,
  pendingEvaluations: 14,
  completedEvaluations: 3876,
  averageScore: 78.4,
};
