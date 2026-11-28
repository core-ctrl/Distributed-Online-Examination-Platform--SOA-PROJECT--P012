package com.soa.notification.controller;

import com.soa.notification.model.Notification;
import com.soa.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @Value("${server.port:8087}")
    private String serverPort;

    // 1. CREATE NOTIFICATION
    @PostMapping
    public ResponseEntity<Map<String, Object>> sendNotification(
            @RequestParam String recipientId,
            @RequestParam String type,
            @RequestParam String title,
            @RequestParam String message) {
        Notification notification = notificationService.createNotification(recipientId, type, title, message);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Notification sent successfully");
        response.put("data", notification);
        return ResponseEntity.ok(response);
    }

    // 2. READ USER'S NOTIFICATIONS
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyNotifications(@RequestHeader("id") String userId) {
        List<Notification> notifications = notificationService.getMyNotifications(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", notifications);
        return ResponseEntity.ok(response);
    }

    // 3. READ SINGLE NOTIFICATION BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getNotificationById(@PathVariable String id) {
        Notification notification = notificationService.getNotificationById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", notification);
        return ResponseEntity.ok(response);
    }

    // 4. READ UNREAD COUNT
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(@RequestHeader("id") String userId) {
        long count = notificationService.getUnreadCount(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("unreadCount", count);
        return ResponseEntity.ok(response);
    }

    // 5. UPDATE: MARK AS READ
    @PutMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(@PathVariable String id) {
        notificationService.markAsRead(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Notification marked as read");
        return ResponseEntity.ok(response);
    }

    // 6. UPDATE: MARK ALL AS READ
    @PutMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(@RequestHeader("id") String userId) {
        notificationService.markAllAsRead(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "All notifications marked as read");
        return ResponseEntity.ok(response);
    }

    // 7. DELETE SINGLE NOTIFICATION
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteNotification(@PathVariable String id) {
        notificationService.deleteNotification(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Notification deleted successfully");
        return ResponseEntity.ok(response);
    }

    // 8. DELETE: CLEAR ALL NOTIFICATIONS
    @DeleteMapping("/clear")
    public ResponseEntity<Map<String, Object>> clearAllNotifications(@RequestHeader("id") String userId) {
        notificationService.clearAllNotifications(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "All notifications cleared");
        return ResponseEntity.ok(response);
    }

    // 9. LOAD BALANCING VERIFICATION ENDPOINT
    @GetMapping("/info/instance")
    public ResponseEntity<Map<String, Object>> getInstanceInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("service", "NOTIFICATION-SERVICE");
        info.put("port", serverPort);
        info.put("instanceId", "NOTIFICATION-SERVICE:" + serverPort);
        info.put("status", "UP");
        return ResponseEntity.ok(info);
    }
}
