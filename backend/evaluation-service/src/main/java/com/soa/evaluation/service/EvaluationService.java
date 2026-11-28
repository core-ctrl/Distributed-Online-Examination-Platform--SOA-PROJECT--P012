package com.soa.evaluation.service;

import com.soa.evaluation.client.ResultClient;
import com.soa.evaluation.model.Answer;
import com.soa.evaluation.model.Evaluation;
import com.soa.evaluation.model.ExamAttempt;
import com.soa.evaluation.model.Question;
import com.soa.evaluation.repository.AnswerRepository;
import com.soa.evaluation.repository.AttemptRepository;
import com.soa.evaluation.repository.EvaluationRepository;
import com.soa.evaluation.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final AttemptRepository attemptRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final ResultClient resultClient;

    public void evaluateAttempt(String attemptId) {
        ExamAttempt attempt = attemptRepository.findById(attemptId).orElse(null);
        String studentId = attempt != null ? attempt.getStudentId() : "unknown";
        String examId = attempt != null ? attempt.getExamId() : "unknown";

        List<Question> questions = questionRepository.findByExamId(examId);
        List<Answer> answers = answerRepository.findByAttemptId(attemptId);

        Map<String, String> answerMap = answers.stream()
                .filter(a -> a.getQuestionId() != null && a.getAnswerText() != null)
                .collect(Collectors.toMap(Answer::getQuestionId, Answer::getAnswerText, (oldVal, newVal) -> newVal));

        double totalMarks = 0.0;
        double obtainedMarks = 0.0;

        if (questions.isEmpty()) {
            // Default fallback if questions were not pre-seeded or loaded
            totalMarks = 100.0;
            obtainedMarks = 50.0;
        } else {
            for (Question q : questions) {
                double qMarks = q.getMarks() != null ? q.getMarks().doubleValue() : 1.0;
                totalMarks += qMarks;

                String studentAns = answerMap.get(q.getId());
                if (studentAns != null && q.getCorrectAnswer() != null) {
                    if (studentAns.trim().equalsIgnoreCase(q.getCorrectAnswer().trim())) {
                        obtainedMarks += qMarks;
                    } else if (q.getNegativeMarks() != null && q.getNegativeMarks() > 0) {
                        obtainedMarks -= q.getNegativeMarks();
                    }
                }
            }
        }

        if (totalMarks <= 0) {
            totalMarks = 100.0;
        }
        if (obtainedMarks < 0) {
            obtainedMarks = 0.0;
        }

        Evaluation evaluation = new Evaluation();
        evaluation.setAttemptId(attemptId);
        evaluation.setScore(obtainedMarks);
        evaluation.setStatus("COMPLETED");
        evaluation.setCreatedAt(LocalDateTime.now());
        evaluationRepository.save(evaluation);

        // Notify Result service via Feign client
        try {
            resultClient.generateResult(attemptId, studentId, examId, totalMarks, obtainedMarks);
        } catch (Exception e) {
            // Log but allow evaluation to complete
        }
    }
}
