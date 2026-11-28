package com.soa.evaluation.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "questions")
public class Question {
    @Id
    private String id;
    private String examId;
    private String type;
    private String correctAnswer;
    private Integer marks;
    private Double negativeMarks;
}
