package com.pms.repository;
import com.pms.entity.TimelineEvent;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.Instant;
import java.util.*;
public interface TimelineEventRepository extends JpaRepository<TimelineEvent, UUID> {
    Page<TimelineEvent> findByEntityIdOrderByEventTimestampDesc(UUID entityId, Pageable pageable);
    Page<TimelineEvent> findByProjectIdOrderByEventTimestampDesc(UUID projectId, Pageable pageable);
    @Query("SELECT te FROM TimelineEvent te WHERE te.project.id = :projectId AND te.eventTimestamp BETWEEN :from AND :to ORDER BY te.eventTimestamp DESC")
    Page<TimelineEvent> findByProjectIdAndDateRange(UUID projectId, Instant from, Instant to, Pageable pageable);
    List<TimelineEvent> findByEntityIdOrderByEventTimestampDesc(UUID entityId);
}
