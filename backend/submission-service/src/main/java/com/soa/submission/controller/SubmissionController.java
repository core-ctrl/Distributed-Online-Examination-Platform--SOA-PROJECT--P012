package com.soa.submission.controller;

import com.soa.submission.dto.AnswerRequest;
import com.soa.submission.model.ExamAttempt;
import com.soa.submission.service.SubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/submissions")
@RequiredArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;

    @Value("${server.port:8084}")
    private String serverPort;

    // 1. START EXAM ATTEMPT
    @PostMapping("/exams/{examId}/start")
    public ResponseEntity<Map<String, Object>> startExam(
            @PathVariable String examId,
            @RequestHeader(value = "id", required = false) String studentId,
            @RequestParam(required = false, defaultValue = "60") Integer duration) {
        ExamAttempt attempt = submissionService.startExam(examId, studentId, duration);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Exam attempt started");
        response.put("data", attempt);
        return ResponseEntity.ok(response);
    }

    // 2. SAVE / UPDATE ANSWER
    @PutMapping("/{attemptId}/answers/{questionId}")
    public ResponseEntity<Map<String, Object>> saveAnswer(
            @PathVariable String attemptId,
            @PathVariable String questionId,
            @RequestBody AnswerRequest request) {
        submissionService.saveAnswer(attemptId, questionId, request);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Answer saved successfully");
        return ResponseEntity.ok(response);
    }

    // 3. SUBMIT EXAM ATTEMPT
    @PostMapping("/{attemptId}/submit")
    public ResponseEntity<Map<String, Object>> submitExam(@PathVariable String attemptId) {
        submissionService.submitExam(attemptId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Exam submitted successfully");
        return ResponseEntity.ok(response);
    }

    // 4. GET ATTEMPT DETAILS WITH ANSWERS
    @GetMapping("/{attemptId}")
    public ResponseEntity<Map<String, Object>> getAttemptDetails(@PathVariable String attemptId) {
        Map<String, Object> details = submissionService.getAttemptDetails(attemptId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", details);
        return ResponseEntity.ok(response);
    }

    // 5. GET ATTEMPTS BY STUDENT
    @GetMapping("/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getAttemptsByStudent(@PathVariable String studentId) {
        List<ExamAttempt> attempts = submissionService.getAttemptsByStudent(studentId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", attempts);
        return ResponseEntity.ok(response);
    }

    // 6. GET ATTEMPTS BY EXAM (Admin only)
    @GetMapping("/exam/{examId}")
    public ResponseEntity<Map<String, Object>> getAttemptsByExam(
            @PathVariable String examId,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        List<ExamAttempt> attempts = submissionService.getAttemptsByExam(examId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", attempts);
        return ResponseEntity.ok(response);
    }

    // 7. DELETE / RESET ATTEMPT (Admin only)
    @DeleteMapping("/{attemptId}")
    public ResponseEntity<Map<String, Object>> deleteAttempt(
            @PathVariable String attemptId,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        submissionService.deleteAttempt(attemptId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Attempt deleted successfully");
        return ResponseEntity.ok(response);
    }

    // 8. LOAD BALANCING VERIFICATION ENDPOINT
    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "SUBMISSION-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "SUBMISSION-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
