package com.example.schedulebackend.controller;

import com.example.schedulebackend.entity.Notification;
import com.example.schedulebackend.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // お知らせを取得
    @GetMapping
    public List<Notification> getNotifications(
            @RequestParam Long userId) {

        return notificationService.getNotificationsByUser(userId);
    }
}