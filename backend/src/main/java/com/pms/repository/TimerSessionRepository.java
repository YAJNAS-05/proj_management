package com.pms.repository;
import com.pms.entity.TimerSession;
import com.pms.entity.enums.TimerState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.*;
public interface TimerSessionRepository extends JpaRepository<TimerSession, UUID> {
    List<TimerSession> findByTaskId(UUID taskId);
    List<TimerSession> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<TimerSession> findByUserIdAndState(UUID userId, TimerState state);
    @Query("SELECT COALESCE(SUM(ts.totalDurationSeconds), 0) FROM TimerSession ts WHERE ts.task.project.id = :projectId AND ts.state = :state")
    Long sumDurationByProjectId(UUID projectId, @org.springframework.data.repository.query.Param("state") com.pms.entity.enums.TimerState state);
}
