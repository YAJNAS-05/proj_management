package com.pms.service;

import com.pms.entity.*;
import com.pms.exception.ResourceNotFoundException;
import com.pms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class TimelineService {

    private final TimelineEventRepository timelineRepo;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public TimelineEvent logEvent(TimelineEvent event) {
        TimelineEvent saved = timelineRepo.save(event);
        // Push via WebSocket
        try {
            if (event.getProject() != null) {
                messagingTemplate.convertAndSend(
                    "/topic/timeline/" + event.getProject().getId(),
                    saved
                );
            }
        } catch (Exception e) {
            // WebSocket push failure is non-critical
        }
        return saved;
    }

    public Page<TimelineEvent> getByProject(UUID projectId, int page, int size) {
        return timelineRepo.findByProjectIdOrderByEventTimestampDesc(
            projectId, PageRequest.of(page, size)
        );
    }

    public Page<TimelineEvent> getByEntity(UUID entityId, int page, int size) {
        return timelineRepo.findByEntityIdOrderByEventTimestampDesc(
            entityId, PageRequest.of(page, size)
        );
    }

    public Page<TimelineEvent> getByProjectAndDateRange(UUID projectId, Instant from, Instant to, int page, int size) {
        return timelineRepo.findByProjectIdAndDateRange(projectId, from, to, PageRequest.of(page, size));
    }
}
