package com.soa.submission.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "EVALUATION-SERVICE")
public interface EvaluationClient {

    @PostMapping("/api/v1/evaluations/attempt/{attemptId}")
    void triggerEvaluation(@PathVariable("attemptId") String attemptId);
}
