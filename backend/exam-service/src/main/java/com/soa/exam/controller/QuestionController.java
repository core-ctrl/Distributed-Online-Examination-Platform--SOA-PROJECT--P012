package com.soa.exam.controller;

import com.soa.exam.dto.ApiResponse;
import com.soa.exam.model.Question;
import com.soa.exam.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/exams/{examId}/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionRepository questionRepository;

    // 1. CREATE QUESTION (Admin only)
    @PostMapping
    public ResponseEntity<ApiResponse<Question>> addQuestion(
            @PathVariable String examId,
            @RequestBody Question question,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can add questions"));
        }
        question.setExamId(examId);
        question.setCreatedAt(LocalDateTime.now());
        Question saved = questionRepository.save(question);
        return ResponseEntity.ok(ApiResponse.success("Question added successfully", saved));
    }

    // 2. READ ALL QUESTIONS FOR EXAM
    @GetMapping
    public ResponseEntity<ApiResponse<List<Question>>> getQuestions(
            @PathVariable String examId,
            @RequestHeader(value = "role", required = false) String role) {
        List<Question> questions = questionRepository.findByExamId(examId);
        if ("ROLE_STUDENT".equals(role)) {
            // Strip out correctAnswer and expectedAnswer for students taking exams
            questions.forEach(q -> {
                q.setCorrectAnswer(null);
                q.setExpectedAnswer(null);
                q.setKeywords(null);
            });
        }
        return ResponseEntity.ok(ApiResponse.success("Fetched questions", questions));
    }

    // 3. READ SINGLE QUESTION BY ID
    @GetMapping("/{questionId}")
    public ResponseEntity<ApiResponse<Question>> getQuestionById(
            @PathVariable String examId,
            @PathVariable String questionId,
            @RequestHeader(value = "role", required = false) String role) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found with id: " + questionId));
        
        if ("ROLE_STUDENT".equals(role)) {
            question.setCorrectAnswer(null);
            question.setExpectedAnswer(null);
            question.setKeywords(null);
        }
        return ResponseEntity.ok(ApiResponse.success("Fetched question", question));
    }

    // 4. UPDATE QUESTION (Admin only)
    @PutMapping("/{questionId}")
    public ResponseEntity<ApiResponse<Question>> updateQuestion(
            @PathVariable String examId,
            @PathVariable String questionId,
            @RequestBody Question updated,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can update questions"));
        }
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new IllegalArgumentException("Question not found with id: " + questionId));
        
        if (updated.getQuestionText() != null) {
            question.setQuestionText(updated.getQuestionText());
        }
        if (updated.getType() != null) {
            question.setType(updated.getType());
        }
        if (updated.getOptions() != null) {
            question.setOptions(updated.getOptions());
        }
        if (updated.getCorrectAnswer() != null) {
            question.setCorrectAnswer(updated.getCorrectAnswer());
        }
        if (updated.getExpectedAnswer() != null) {
            question.setExpectedAnswer(updated.getExpectedAnswer());
        }
        if (updated.getKeywords() != null) {
            question.setKeywords(updated.getKeywords());
        }
        if (updated.getMarks() != null) {
            question.setMarks(updated.getMarks());
        }
        if (updated.getNegativeMarks() != null) {
            question.setNegativeMarks(updated.getNegativeMarks());
        }
        
        Question saved = questionRepository.save(question);
        return ResponseEntity.ok(ApiResponse.success("Question updated successfully", saved));
    }

    // 5. DELETE QUESTION (Admin only)
    @DeleteMapping("/{questionId}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(
            @PathVariable String examId,
            @PathVariable String questionId,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can delete questions"));
        }
        if (!questionRepository.existsById(questionId)) {
            throw new IllegalArgumentException("Question not found with id: " + questionId);
        }
        questionRepository.deleteById(questionId);
        return ResponseEntity.ok(ApiResponse.success("Question deleted successfully", null));
    }
}
