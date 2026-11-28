package com.soa.student.service;

import com.soa.student.dto.StudentUpdateRequest;
import com.soa.student.model.User;
import com.soa.student.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StudentService {

    private final UserRepository userRepository;

    @Autowired
    public StudentService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllStudents() {
        return userRepository.findAll();
    }

    public List<User> getPendingRegistrations() {
        return userRepository.findByStatus("PENDING");
    }

    public void approveRegistration(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        if (!"PENDING".equals(user.getStatus())) {
            throw new IllegalArgumentException("User is not in PENDING status");
        }

        user.setStatus("ACTIVE");
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public void rejectRegistration(String id, String reason) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        if (!"PENDING".equals(user.getStatus())) {
            throw new IllegalArgumentException("User is not in PENDING status");
        }

        user.setStatus("REJECTED");
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public User getStudentById(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    public User updateStudent(String id, StudentUpdateRequest request) {
        User user = getStudentById(id);
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName());
        }
        if (request.getDepartment() != null) {
            user.setDepartment(request.getDepartment());
        }
        if (request.getYear() != null) {
            user.setYear(request.getYear());
        }
        if (request.getSection() != null) {
            user.setSection(request.getSection());
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            user.setStatus(request.getStatus());
        }
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    public void deleteStudent(String id) {
        if (!userRepository.existsById(id)) {
            throw new IllegalArgumentException("User not found with id: " + id);
        }
        userRepository.deleteById(id);
    }
}
