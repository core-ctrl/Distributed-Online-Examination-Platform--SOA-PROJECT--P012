package com.soa.result.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "results")
public class Result {
    @Id
    private String id;
    private String studentId;
    private String examId;
    private String attemptId;
    private Double totalMarks;
    private Double obtainedMarks;
    private Double percentage;
    private String status; // PASS, FAIL, PENDING
    private Boolean published;
    private String remarks;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;
}
