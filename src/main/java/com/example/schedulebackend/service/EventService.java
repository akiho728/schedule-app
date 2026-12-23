package com.example.schedulebackend.service;

import com.example.schedulebackend.entity.Event;
import com.example.schedulebackend.entity.User;
import com.example.schedulebackend.repository.EventRepository;
import com.example.schedulebackend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public EventService(
            EventRepository eventRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // ユーザーごとの予定を取得
    public List<Event> getEventsByUser(Long userId) {
        return eventRepository.findByUser_UserId(userId);
    }

    // 予定を登禄
    public Event saveEvent(Event event, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        event.setUser(user);

        Event savedEvent = eventRepository.save(event);

        notificationService.createNotification(
                userId,
                "予定登録のお知らせ：" + savedEvent.getTitle() + " が登録されました。"
        );

        return savedEvent;
    }

// 予定を更新
public Event updateEvent(Long eventId, Long userId, Event updatedEvent) {

    Event event = eventRepository
            .findByEventIdAndUser_UserId(eventId, userId)
            .orElseThrow(() -> new RuntimeException("予定が見つかりません"));

    event.setTitle(updatedEvent.getTitle());
    event.setStartDatetime(updatedEvent.getStartDatetime());
    event.setEndDatetime(updatedEvent.getEndDatetime());
    event.setDescription(updatedEvent.getDescription());
    event.setSourceType(updatedEvent.getSourceType());

    Event savedEvent = eventRepository.save(event);

    notificationService.createNotification(
            userId,
            "予定変更のお知らせ：" + savedEvent.getTitle() + " が更新されました。"
    );

    return savedEvent;
}

// 予定を削除
public void deleteEvent(Long eventId, Long userId) {

    Event event = eventRepository
            .findByEventIdAndUser_UserId(eventId, userId)
            .orElseThrow(() -> new RuntimeException("予定が見つかりません"));

    // 削除前に予定名を取得
    String eventTitle = event.getTitle();

    // 予定を削除
    eventRepository.delete(event);

    // 削除通知を保存
    notificationService.createNotification(
            userId,
            "予定削除のお知らせ：" + eventTitle + " が削除されました。"
    );
}
}