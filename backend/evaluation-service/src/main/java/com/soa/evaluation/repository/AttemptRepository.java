package com.soa.evaluation.repository;

import com.soa.evaluation.model.ExamAttempt;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AttemptRepository extends MongoRepository<ExamAttempt, String> {
}
