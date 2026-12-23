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

    public EventService(
            EventRepository eventRepository,
            UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    // ユーザーごとの予定を取得
    public List<Event> getEventsByUser(Long userId) {
        return eventRepository.findByUser_UserId(userId);
    }

    // 予定を登録
    public Event saveEvent(Event event, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        event.setUser(user);

        return eventRepository.save(event);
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

    return eventRepository.save(event);
}

// 予定を削除
public void deleteEvent(Long eventId, Long userId) {
    Event event = eventRepository
            .findByEventIdAndUser_UserId(eventId, userId)
            .orElseThrow(() -> new RuntimeException("予定が見つかりません"));

    eventRepository.delete(event);
}
}