package com.example.schedulebackend.service;

import com.example.schedulebackend.entity.User;
import com.example.schedulebackend.entity.Notification;
import com.example.schedulebackend.repository.UserRepository;
import com.example.schedulebackend.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }


    public List<Notification> getNotificationsByUser(Long userId) {
        return notificationRepository.findByUser_UserId(userId);
    }

    public void createNotification(Long userId, String message) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setMessage(message);
        notification.setIsRead(false);

        notificationRepository.save(notification);
    }

}

