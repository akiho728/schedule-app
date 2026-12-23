package com.example.schedulebackend.repository;

import com.example.schedulebackend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByUser_UserId(Long userId);

    Optional<Event> findByEventIdAndUser_UserId(
            Long eventId,
            Long userId
    );
}

