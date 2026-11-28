package com.soa.result.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "NOTIFICATION-SERVICE")
public interface NotificationClient {

    @PostMapping("/api/v1/notifications")
    void sendNotification(
            @RequestParam("recipientId") String recipientId,
            @RequestParam("type") String type,
            @RequestParam("title") String title,
            @RequestParam("message") String message
    );
}
