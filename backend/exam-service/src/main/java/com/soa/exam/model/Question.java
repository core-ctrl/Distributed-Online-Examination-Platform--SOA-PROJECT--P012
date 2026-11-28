package com.soa.exam.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "questions")
public class Question {
    @Id
    private String id;
    private String examId;
    private String type; // MCQ, SHORT_ANSWER, LONG_ANSWER
    private String questionText;
    private List<String> options;
    private String correctAnswer; // NOT exposed to student
    private String expectedAnswer;
    private List<String> keywords;
    private Integer marks;
    private Double negativeMarks;
    private String difficulty; // EASY, MEDIUM, HARD
    private String unit;
    private String topic;
    private EvaluationMode evaluationMode;
    private LocalDateTime createdAt;
}
