package com.soa.exam.service;

import com.soa.exam.dto.ExamRequest;
import com.soa.exam.model.Exam;
import com.soa.exam.model.ExamStatus;
import com.soa.exam.repository.ExamRepository;
import com.soa.exam.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;

    public Exam createExam(ExamRequest request, String createdBy) {
        Exam exam = Exam.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .subject(request.getSubject())
                .course(request.getCourse())
                .durationMinutes(request.getDurationMinutes())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .totalMarks(request.getTotalMarks())
                .passingMarks(request.getPassingMarks())
                .questionCount(request.getQuestionCount())
                .questionType(request.getQuestionType())
                .evaluationMode(request.getEvaluationMode())
                .negativeMarking(request.getNegativeMarking())
                .negativeMarks(request.getNegativeMarks())
                .resultReleaseMode(request.getResultReleaseMode())
                .status(request.getStatus() != null ? request.getStatus() : ExamStatus.DRAFT)
                .createdBy(createdBy)
                .createdAt(LocalDateTime.now())
                .build();
        return examRepository.save(exam);
    }

    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }
    
    public List<Exam> getUpcomingExams() {
        return examRepository.findByStatus(ExamStatus.SCHEDULED);
    }

    public List<Exam> getActiveExams() {
        return examRepository.findByStatus(ExamStatus.ACTIVE);
    }

    public Exam getExamById(String id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found with id: " + id));
    }

    public Exam updateExam(String id, ExamRequest request) {
        Exam exam = getExamById(id);
        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            exam.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            exam.setDescription(request.getDescription());
        }
        if (request.getSubject() != null) {
            exam.setSubject(request.getSubject());
        }
        if (request.getCourse() != null) {
            exam.setCourse(request.getCourse());
        }
        if (request.getDurationMinutes() != null) {
            exam.setDurationMinutes(request.getDurationMinutes());
        }
        if (request.getStartTime() != null) {
            exam.setStartTime(request.getStartTime());
        }
        if (request.getEndTime() != null) {
            exam.setEndTime(request.getEndTime());
        }
        if (request.getTotalMarks() != null) {
            exam.setTotalMarks(request.getTotalMarks());
        }
        if (request.getPassingMarks() != null) {
            exam.setPassingMarks(request.getPassingMarks());
        }
        if (request.getQuestionCount() != null) {
            exam.setQuestionCount(request.getQuestionCount());
        }
        if (request.getEvaluationMode() != null) {
            exam.setEvaluationMode(request.getEvaluationMode());
        }
        if (request.getNegativeMarking() != null) {
            exam.setNegativeMarking(request.getNegativeMarking());
        }
        if (request.getNegativeMarks() != null) {
            exam.setNegativeMarks(request.getNegativeMarks());
        }
        if (request.getStatus() != null) {
            exam.setStatus(request.getStatus());
        }
        exam.setUpdatedAt(LocalDateTime.now());
        return examRepository.save(exam);
    }

    public void deleteExam(String id) {
        if (!examRepository.existsById(id)) {
            throw new IllegalArgumentException("Exam not found with id: " + id);
        }
        questionRepository.deleteByExamId(id);
        examRepository.deleteById(id);
    }

    public void publishExam(String id) {
        Exam exam = getExamById(id);
        exam.setStatus(ExamStatus.SCHEDULED);
        exam.setUpdatedAt(LocalDateTime.now());
        examRepository.save(exam);
    }
}
