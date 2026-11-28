package com.soa.evaluation.controller;

import com.soa.evaluation.model.Evaluation;
import com.soa.evaluation.repository.EvaluationRepository;
import com.soa.evaluation.service.EvaluationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/evaluations")
@RequiredArgsConstructor
public class EvaluationController {

    private final EvaluationService evaluationService;
    private final EvaluationRepository evaluationRepository;

    @Value("${server.port:8085}")
    private String serverPort;

    @PostMapping("/attempt/{attemptId}")
    public ResponseEntity<Map<String, Object>> triggerEvaluation(@PathVariable String attemptId) {
        evaluationService.evaluateAttempt(attemptId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Evaluation completed successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/attempt/{attemptId}")
    public ResponseEntity<Map<String, Object>> getEvaluationByAttempt(@PathVariable String attemptId) {
        Evaluation eval = evaluationRepository.findById(attemptId).orElse(null);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", eval);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "EVALUATION-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "EVALUATION-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
