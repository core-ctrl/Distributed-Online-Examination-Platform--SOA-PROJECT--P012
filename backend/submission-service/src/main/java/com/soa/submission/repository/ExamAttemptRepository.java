package com.soa.submission.repository;

import com.soa.submission.model.ExamAttempt;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamAttemptRepository extends MongoRepository<ExamAttempt, String> {
    Optional<ExamAttempt> findByExamIdAndStudentId(String examId, String studentId);
    List<ExamAttempt> findByStudentId(String studentId);
    List<ExamAttempt> findByExamId(String examId);
}
