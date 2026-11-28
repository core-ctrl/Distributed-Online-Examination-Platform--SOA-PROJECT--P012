package com.soa.evaluation.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Document(collection = "evaluations")
public class Evaluation {
    @Id
    private String id;
    private String attemptId;
    private Double score;
    private String status; // COMPLETED, PENDING_MANUAL
    private LocalDateTime createdAt;
}
