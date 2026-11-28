package com.soa.evaluation.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "exam_attempts")
public class ExamAttempt {
    @Id
    private String id;
    private String examId;
    private String studentId;
}
