package com.soa.result.repository;

import com.soa.result.model.Result;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResultRepository extends MongoRepository<Result, String> {
    List<Result> findByStudentIdAndPublishedTrue(String studentId);
    List<Result> findByStudentId(String studentId);
    List<Result> findByExamId(String examId);
    Optional<Result> findByAttemptId(String attemptId);
}
