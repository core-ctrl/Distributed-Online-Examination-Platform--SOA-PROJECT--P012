package com.soa.exam.dto;

import com.soa.exam.model.EvaluationMode;
import com.soa.exam.model.ExamStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ExamRequest {
    private String title;
    private String description;
    private String subject;
    private String course;
    private Integer durationMinutes;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer totalMarks;
    private Integer passingMarks;
    private Integer questionCount;
    private String questionType;
    private EvaluationMode evaluationMode;
    private Boolean negativeMarking;
    private Double negativeMarks;
    private String resultReleaseMode;
    private ExamStatus status;
}
