package com.soa.result.service;

import com.soa.result.client.NotificationClient;
import com.soa.result.model.Result;
import com.soa.result.repository.ResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ResultService {

    private final ResultRepository resultRepository;
    private final NotificationClient notificationClient;

    public Result generateResult(String attemptId, String studentId, String examId, Double totalMarks, Double score) {
        double total = (totalMarks != null && totalMarks > 0) ? totalMarks : 100.0;
        double obtained = (score != null) ? score : 0.0;
        double percentage = (obtained / total) * 100.0;
        String status = percentage >= 40.0 ? "PASS" : "FAIL";

        Optional<Result> existing = resultRepository.findByAttemptId(attemptId);
        Result result;
        if (existing.isPresent()) {
            result = existing.get();
            result.setTotalMarks(total);
            result.setObtainedMarks(obtained);
            result.setPercentage(percentage);
            result.setStatus(status);
        } else {
            result = Result.builder()
                    .attemptId(attemptId)
                    .studentId(studentId != null ? studentId : "unknown")
                    .examId(examId != null ? examId : "unknown")
                    .totalMarks(total)
                    .obtainedMarks(obtained)
                    .percentage(percentage)
                    .status(status)
                    .published(false)
                    .createdAt(LocalDateTime.now())
                    .build();
        }

        return resultRepository.save(result);
    }

    public List<Result> getAllResults() {
        return resultRepository.findAll();
    }

    public Result getResultById(String id) {
        return resultRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Result not found with id: " + id));
    }

    public List<Result> getMyResults(String studentId) {
        return resultRepository.findByStudentIdAndPublishedTrue(studentId);
    }

    public List<Result> getResultsByExam(String examId) {
        return resultRepository.findByExamId(examId);
    }

    public Result updateResult(String id, Double obtainedMarks, String remarks) {
        Result result = getResultById(id);
        if (obtainedMarks != null) {
            result.setObtainedMarks(obtainedMarks);
            double total = (result.getTotalMarks() != null && result.getTotalMarks() > 0) ? result.getTotalMarks() : 100.0;
            double percentage = (obtainedMarks / total) * 100.0;
            result.setPercentage(percentage);
            result.setStatus(percentage >= 40.0 ? "PASS" : "FAIL");
        }
        if (remarks != null) {
            result.setRemarks(remarks);
        }
        return resultRepository.save(result);
    }

    public void deleteResult(String id) {
        if (!resultRepository.existsById(id)) {
            throw new IllegalArgumentException("Result not found with id: " + id);
        }
        resultRepository.deleteById(id);
    }

    public void publishResult(String id) {
        Result result = getResultById(id);
        result.setPublished(true);
        result.setPublishedAt(LocalDateTime.now());
        resultRepository.save(result);

        // Notify student via Feign Client to Notification Service
        try {
            notificationClient.sendNotification(
                    result.getStudentId(),
                    "RESULT_PUBLISHED",
                    "Exam Results Published",
                    "Your score for exam " + result.getExamId() + " is " + result.getObtainedMarks() + "/" + result.getTotalMarks() + " (" + String.format("%.1f", result.getPercentage()) + "%) - Status: " + result.getStatus()
            );
        } catch (Exception e) {
            // Notification failed gracefully
        }
    }
}
