package com.soa.evaluation.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "RESULT-SERVICE")
public interface ResultClient {

    @PostMapping("/api/v1/results/generate")
    void generateResult(
            @RequestParam("attemptId") String attemptId,
            @RequestParam("studentId") String studentId,
            @RequestParam("examId") String examId,
            @RequestParam("totalMarks") Double totalMarks,
            @RequestParam("score") Double score
    );
}
