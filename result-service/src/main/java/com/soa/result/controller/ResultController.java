package com.soa.result.controller;

import com.soa.result.model.Result;
import com.soa.result.service.ResultService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/results")
@RequiredArgsConstructor
public class ResultController {

    private final ResultService resultService;

    @Value("${server.port:8086}")
    private String serverPort;

    // 1. GENERATE RESULT (Called by Evaluation Service or Admin)
    @PostMapping("/generate")
    public ResponseEntity<Map<String, Object>> generateResult(
            @RequestParam String attemptId,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String examId,
            @RequestParam(required = false) Double totalMarks,
            @RequestParam Double score) {
        Result result = resultService.generateResult(attemptId, studentId, examId, totalMarks, score);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Result generated successfully");
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    // 2. READ ALL RESULTS (Admin only)
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllResults(
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        List<Result> results = resultService.getAllResults();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", results);
        return ResponseEntity.ok(response);
    }

    // 3. READ SINGLE RESULT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getResultById(@PathVariable String id) {
        Result result = resultService.getResultById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    // 4. READ RESULTS FOR STUDENT
    @GetMapping("/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getMyResults(@PathVariable String studentId) {
        List<Result> results = resultService.getMyResults(studentId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", results);
        return ResponseEntity.ok(response);
    }

    // 5. READ RESULTS FOR EXAM (Admin only)
    @GetMapping("/exam/{examId}")
    public ResponseEntity<Map<String, Object>> getResultsByExam(
            @PathVariable String examId,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        List<Result> results = resultService.getResultsByExam(examId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", results);
        return ResponseEntity.ok(response);
    }

    // 6. UPDATE RESULT (Admin only)
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateResult(
            @PathVariable String id,
            @RequestParam(required = false) Double score,
            @RequestParam(required = false) String remarks,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        Result updated = resultService.updateResult(id, score, remarks);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Result updated successfully");
        response.put("data", updated);
        return ResponseEntity.ok(response);
    }

    // 7. DELETE RESULT (Admin only)
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteResult(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        resultService.deleteResult(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Result deleted successfully");
        return ResponseEntity.ok(response);
    }

    // 8. PUBLISH RESULT (Admin only)
    @PostMapping("/{id}/publish")
    public ResponseEntity<Map<String, Object>> publishResult(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Admin privilege required");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        resultService.publishResult(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Result published and student notified");
        return ResponseEntity.ok(response);
    }

    // 9. LOAD BALANCING VERIFICATION ENDPOINT
    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "RESULT-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "RESULT-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
