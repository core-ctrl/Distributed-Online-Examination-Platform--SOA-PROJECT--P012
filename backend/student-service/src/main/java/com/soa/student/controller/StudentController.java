package com.soa.student.controller;

import com.soa.student.dto.ApiResponse;
import com.soa.student.dto.RejectRequest;
import com.soa.student.dto.StudentUpdateRequest;
import com.soa.student.model.User;
import com.soa.student.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentService studentService;

    @Value("${server.port:8082}")
    private String serverPort;

    @Autowired
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // 1. READ ALL STUDENTS (Admin only)
    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllStudents(@RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Admin privilege required"));
        }
        return ResponseEntity.ok(ApiResponse.success("All students fetched", studentService.getAllStudents()));
    }

    // 2. READ PENDING REGISTRATIONS (Admin only)
    @GetMapping("/registrations/pending")
    public ResponseEntity<ApiResponse<List<User>>> getPendingRegistrations(@RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Forbidden"));
        }
        return ResponseEntity.ok(ApiResponse.success("Pending registrations fetched", studentService.getPendingRegistrations()));
    }

    // 3. READ SINGLE STUDENT BY ID (Admin only)
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getStudentById(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role,
            @RequestHeader(value = "id", required = false) String requestingUserId) {
        
        // Admin can view any student; student can view their own profile
        if (!"ROLE_ADMIN".equals(role) && !id.equals(requestingUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Forbidden"));
        }
        return ResponseEntity.ok(ApiResponse.success("Student profile fetched", studentService.getStudentById(id)));
    }

    // 4. READ CURRENT STUDENT PROFILE
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<User>> getMyProfile(@RequestHeader("id") String userId) {
        User user = studentService.getStudentById(userId);
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", user));
    }

    // 5. UPDATE CURRENT STUDENT PROFILE
    @PutMapping("/me")
    public ResponseEntity<ApiResponse<User>> updateMyProfile(
            @RequestHeader("id") String userId,
            @RequestBody StudentUpdateRequest request) {
        // Students cannot change their status to ACTIVE/ADMIN
        request.setStatus(null);
        User updated = studentService.updateStudent(userId, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    // 6. UPDATE STUDENT BY ID (Admin only)
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateStudent(
            @PathVariable String id,
            @RequestBody StudentUpdateRequest request,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Admin privilege required"));
        }
        User updated = studentService.updateStudent(id, request);
        return ResponseEntity.ok(ApiResponse.success("Student updated successfully", updated));
    }

    // 7. DELETE STUDENT BY ID (Admin only)
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStudent(
            @PathVariable String id,
            @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Admin privilege required"));
        }
        studentService.deleteStudent(id);
        return ResponseEntity.ok(ApiResponse.success("Student deleted successfully", null));
    }

    // 8. APPROVE REGISTRATION (Admin only)
    @PostMapping("/registrations/{id}/approve")
    public ResponseEntity<ApiResponse<String>> approveRegistration(@PathVariable String id, @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Forbidden"));
        }
        studentService.approveRegistration(id);
        return ResponseEntity.ok(ApiResponse.success("Registration approved", null));
    }

    // 9. REJECT REGISTRATION (Admin only)
    @PostMapping("/registrations/{id}/reject")
    public ResponseEntity<ApiResponse<String>> rejectRegistration(@PathVariable String id, @RequestBody RejectRequest request, @RequestHeader(value = "role", required = false) String role) {
        if (!"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Forbidden"));
        }
        studentService.rejectRegistration(id, request != null ? request.getReason() : "");
        return ResponseEntity.ok(ApiResponse.success("Registration rejected", null));
    }

    // 10. LOAD BALANCING VERIFICATION ENDPOINT
    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "STUDENT-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "STUDENT-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
