package com.example.schedulebackend.controller;

import com.example.schedulebackend.entity.Event;
import com.example.schedulebackend.service.EventService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    // 予定一覧を取得
    @GetMapping
    public List<Event> getEventsByUser(@RequestParam Long userId) {
        return eventService.getEventsByUser(userId);
    }

    // 予定を登録
    @PostMapping
    public Event createEvent(
            @RequestBody Event event,
            @RequestParam Long userId) {

        return eventService.saveEvent(event, userId);
    }
    // 予定を更新
    @PutMapping("/{eventId}")
    public Event updateEvent(
            @PathVariable Long eventId,
            @RequestParam Long userId,
            @RequestBody Event event) {

        return eventService.updateEvent(eventId, userId, event);
    }

    // 予定を削除
    @DeleteMapping("/{eventId}")
    public void deleteEvent(
            @PathVariable Long eventId,
            @RequestParam Long userId) {

        eventService.deleteEvent(eventId, userId);
    }
}