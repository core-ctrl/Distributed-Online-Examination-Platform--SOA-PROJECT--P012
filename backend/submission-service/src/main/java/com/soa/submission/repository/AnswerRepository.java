package com.soa.submission.repository;

import com.soa.submission.model.Answer;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AnswerRepository extends MongoRepository<Answer, String> {
    Optional<Answer> findByAttemptIdAndQuestionId(String attemptId, String questionId);
    List<Answer> findByAttemptId(String attemptId);
    void deleteByAttemptId(String attemptId);
}
