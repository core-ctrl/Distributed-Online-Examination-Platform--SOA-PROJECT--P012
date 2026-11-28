package com.soa.submission.service;

import com.soa.submission.client.EvaluationClient;
import com.soa.submission.dto.AnswerRequest;
import com.soa.submission.model.Answer;
import com.soa.submission.model.AttemptStatus;
import com.soa.submission.model.ExamAttempt;
import com.soa.submission.repository.AnswerRepository;
import com.soa.submission.repository.ExamAttemptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final ExamAttemptRepository attemptRepository;
    private final AnswerRepository answerRepository;
    private final EvaluationClient evaluationClient;

    public ExamAttempt startExam(String examId, String studentId, Integer durationMinutes) {
        Optional<ExamAttempt> existing = attemptRepository.findByExamIdAndStudentId(examId, studentId);
        if (existing.isPresent()) {
            return existing.get();
        }
        
        LocalDateTime now = LocalDateTime.now();
        ExamAttempt attempt = ExamAttempt.builder()
                .examId(examId)
                .studentId(studentId)
                .startedAt(now)
                .expectedEndAt(now.plusMinutes(durationMinutes != null ? durationMinutes : 60))
                .status(AttemptStatus.IN_PROGRESS)
                .violations(0)
                .build();
                
        return attemptRepository.save(attempt);
    }

    public void saveAnswer(String attemptId, String questionId, AnswerRequest request) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with id: " + attemptId));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("Cannot save answers for non-active exam");
        }

        if (LocalDateTime.now().isAfter(attempt.getExpectedEndAt())) {
            attempt.setStatus(AttemptStatus.AUTO_SUBMITTED);
            attempt.setSubmittedAt(LocalDateTime.now());
            attemptRepository.save(attempt);
            evaluationClient.triggerEvaluation(attemptId);
            throw new IllegalArgumentException("Exam time has expired. Exam auto-submitted.");
        }

        Answer answer = answerRepository.findByAttemptIdAndQuestionId(attemptId, questionId)
                .orElse(Answer.builder().attemptId(attemptId).questionId(questionId).build());

        answer.setAnswerText(request.getAnswer());
        answer.setUpdatedAt(LocalDateTime.now());
        answerRepository.save(answer);
    }

    public void submitExam(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with id: " + attemptId));

        if (attempt.getStatus() != AttemptStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("Exam is already submitted or not started");
        }

        attempt.setStatus(AttemptStatus.SUBMITTED);
        attempt.setSubmittedAt(LocalDateTime.now());
        attemptRepository.save(attempt);

        // Trigger Evaluation Service via Feign Client
        try {
            evaluationClient.triggerEvaluation(attemptId);
        } catch (Exception e) {
            // Log but don't fail submission if evaluation service is temporarily queued
        }
    }

    public Map<String, Object> getAttemptDetails(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with id: " + attemptId));
        List<Answer> answers = answerRepository.findByAttemptId(attemptId);

        Map<String, Object> details = new HashMap<>();
        details.put("attempt", attempt);
        details.put("answers", answers);
        return details;
    }

    public List<ExamAttempt> getAttemptsByStudent(String studentId) {
        return attemptRepository.findByStudentId(studentId);
    }

    public List<ExamAttempt> getAttemptsByExam(String examId) {
        return attemptRepository.findByExamId(examId);
    }

    public void deleteAttempt(String attemptId) {
        if (!attemptRepository.existsById(attemptId)) {
            throw new IllegalArgumentException("Attempt not found with id: " + attemptId);
        }
        answerRepository.deleteByAttemptId(attemptId);
        attemptRepository.deleteById(attemptId);
    }
}
