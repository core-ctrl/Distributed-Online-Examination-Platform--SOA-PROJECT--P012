package com.soa.exam.repository;

import com.soa.exam.model.Exam;
import com.soa.exam.model.ExamStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends MongoRepository<Exam, String> {
    List<Exam> findByStatus(ExamStatus status);
}
