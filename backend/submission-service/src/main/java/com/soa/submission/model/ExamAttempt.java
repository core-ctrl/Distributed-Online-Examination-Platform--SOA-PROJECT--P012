package com.soa.submission.model;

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
@Document(collection = "exam_attempts")
public class ExamAttempt {
    @Id
    private String id;
    private String examId;
    private String studentId;
    private LocalDateTime startedAt;
    private LocalDateTime expectedEndAt;
    private AttemptStatus status;
    private Integer violations;
    private LocalDateTime submittedAt;
}
