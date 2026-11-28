package com.soa.exam.controller;

import com.soa.exam.dto.ApiResponse;
import com.soa.exam.dto.ExamRequest;
import com.soa.exam.model.Exam;
import com.soa.exam.service.ExamService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;

    @Value("${server.port:8083}")
    private String serverPort;

    // 1. CREATE EXAM (Admin only)
    @PostMapping
    public ResponseEntity<ApiResponse<Exam>> createExam(
            @RequestBody ExamRequest request,
            @RequestHeader(value = "id", required = false) String adminId,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can create exams"));
        }
        return ResponseEntity.ok(ApiResponse.success("Exam created successfully", examService.createExam(request, adminId)));
    }

    // 2. READ ALL EXAMS
    @GetMapping
    public ResponseEntity<ApiResponse<List<Exam>>> getAllExams() {
        return ResponseEntity.ok(ApiResponse.success("Fetched all exams", examService.getAllExams()));
    }
    
    // 3. READ UPCOMING EXAMS
    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<Exam>>> getUpcomingExams() {
        return ResponseEntity.ok(ApiResponse.success("Fetched upcoming exams", examService.getUpcomingExams()));
    }

    // 4. READ ACTIVE EXAMS
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<Exam>>> getActiveExams() {
        return ResponseEntity.ok(ApiResponse.success("Fetched active exams", examService.getActiveExams()));
    }

    // 5. READ EXAM BY ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Exam>> getExamById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Fetched exam", examService.getExamById(id)));
    }

    // 6. UPDATE EXAM (Admin only)
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Exam>> updateExam(
            @PathVariable String id,
            @RequestBody ExamRequest request,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can update exams"));
        }
        Exam updated = examService.updateExam(id, request);
        return ResponseEntity.ok(ApiResponse.success("Exam updated successfully", updated));
    }

    // 7. DELETE EXAM (Admin only)
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExam(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can delete exams"));
        }
        examService.deleteExam(id);
        return ResponseEntity.ok(ApiResponse.success("Exam deleted successfully", null));
    }

    // 8. PUBLISH EXAM (Admin only)
    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<Void>> publishExam(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Only admins can publish exams"));
        }
        examService.publishExam(id);
        return ResponseEntity.ok(ApiResponse.success("Exam published successfully", null));
    }

    // 9. LOAD BALANCING VERIFICATION ENDPOINT
    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "EXAM-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "EXAM-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
