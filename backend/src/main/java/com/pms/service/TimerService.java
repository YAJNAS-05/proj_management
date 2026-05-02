package com.pms.service;

import com.pms.entity.*;
import com.pms.entity.enums.TimerState;
import com.pms.exception.ResourceNotFoundException;
import com.pms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class TimerService {

    private final TimerSessionRepository timerRepo;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TimelineService timelineService;
    private final SimpMessagingTemplate messagingTemplate;

    public TimerSession startTimer(UUID taskId, UUID userId, String notes, Boolean billable) {
        // Stop any existing running timer for user
        timerRepo.findByUserIdAndState(userId, TimerState.RUNNING)
            .ifPresent(existing -> stopTimerInternal(existing));

        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        TimerSession session = TimerSession.builder()
            .task(task)
            .user(user)
            .state(TimerState.RUNNING)
            .startedAt(Instant.now())
            .timezone(user.getTimezone())
            .notes(notes)
            .billable(billable != null ? billable : false)
            .build();

        timerRepo.save(session);

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TIMER_SESSION")
            .entityId(session.getId())
            .project(task.getProject())
            .user(user)
            .eventType("TIMER_STARTED")
            .eventTimestamp(Instant.now())
            .newValue(Map.of("state", "RUNNING", "startedAt", session.getStartedAt().toString(), "taskId", taskId.toString()))
            .build());

        broadcastTimer(session);
        return session;
    }

    public TimerSession pauseTimer(UUID sessionId, UUID userId) {
        TimerSession session = timerRepo.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Timer session not found"));

        if (session.getState() != TimerState.RUNNING) {
            throw new RuntimeException("Timer is not running");
        }

        Instant now = Instant.now();
        Duration elapsed = Duration.between(session.getStartedAt(), now);

        session.setState(TimerState.PAUSED);
        session.setPausedAt(now);
        session.setTotalDurationSeconds(session.getTotalDurationSeconds() + elapsed.getSeconds());
        timerRepo.save(session);

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TIMER_SESSION")
            .entityId(sessionId)
            .project(session.getTask().getProject())
            .user(session.getUser())
            .eventType("TIMER_PAUSED")
            .eventTimestamp(now)
            .previousValue(Map.of("state", "RUNNING"))
            .newValue(Map.of("state", "PAUSED", "elapsedSeconds", elapsed.getSeconds(), "pausedAt", now.toString()))
            .durationSinceLastEvent(elapsed.getSeconds())
            .build());

        broadcastTimer(session);
        return session;
    }

    public TimerSession resumeTimer(UUID sessionId, UUID userId) {
        TimerSession session = timerRepo.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Timer session not found"));

        if (session.getState() != TimerState.PAUSED) {
            throw new RuntimeException("Timer is not paused");
        }

        Instant now = Instant.now();
        Duration pausedFor = Duration.between(session.getPausedAt(), now);

        session.setState(TimerState.RUNNING);
        session.setResumedAt(now);
        session.setStartedAt(now); // reset start for next elapsed calc
        timerRepo.save(session);

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TIMER_SESSION")
            .entityId(sessionId)
            .project(session.getTask().getProject())
            .user(session.getUser())
            .eventType("TIMER_RESUMED")
            .eventTimestamp(now)
            .newValue(Map.of("state", "RUNNING", "pausedForSeconds", pausedFor.getSeconds()))
            .durationSinceLastEvent(pausedFor.getSeconds())
            .build());

        broadcastTimer(session);
        return session;
    }

    public TimerSession stopTimer(UUID sessionId, UUID userId) {
        TimerSession session = timerRepo.findById(sessionId)
            .orElseThrow(() -> new ResourceNotFoundException("Timer session not found"));
        return stopTimerInternal(session);
    }

    private TimerSession stopTimerInternal(TimerSession session) {
        Instant now = Instant.now();
        Duration finalElapsed = session.getState() == TimerState.RUNNING
            ? Duration.ofSeconds(session.getTotalDurationSeconds())
                .plus(Duration.between(session.getStartedAt(), now))
            : Duration.ofSeconds(session.getTotalDurationSeconds());

        session.setState(TimerState.STOPPED);
        session.setStoppedAt(now);
        session.setTotalDurationSeconds(finalElapsed.getSeconds());
        timerRepo.save(session);

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TIMER_SESSION")
            .entityId(session.getId())
            .project(session.getTask().getProject())
            .user(session.getUser())
            .eventType("TIMER_STOPPED")
            .eventTimestamp(now)
            .newValue(Map.of(
                "state", "STOPPED",
                "totalSeconds", finalElapsed.getSeconds(),
                "humanReadable", formatDuration(finalElapsed)
            ))
            .build());

        broadcastTimer(session);
        return session;
    }

    public List<TimerSession> getTaskTimerSessions(UUID taskId) {
        return timerRepo.findByTaskId(taskId);
    }

    public List<TimerSession> getUserTimerSessions(UUID userId) {
        return timerRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Optional<TimerSession> getActiveTimer(UUID userId) {
        return timerRepo.findByUserIdAndState(userId, TimerState.RUNNING);
    }

    private void broadcastTimer(TimerSession session) {
        try {
            messagingTemplate.convertAndSend("/topic/timer/" + session.getUser().getId(), session);
        } catch (Exception e) {
            // non-critical
        }
    }

    private String formatDuration(Duration d) {
        return String.format("%02dh %02dm %02ds",
            d.toHours(), d.toMinutesPart(), d.toSecondsPart());
    }
}
