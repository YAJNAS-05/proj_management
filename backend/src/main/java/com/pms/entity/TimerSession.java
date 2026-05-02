package com.pms.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pms.entity.enums.TimerState;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "timer_sessions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class TimerSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    @JsonIgnoreProperties({"taskList", "parentTask", "customFields", "description", "tags"})
    private Task task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"organization", "passwordHash", "lastLoginAt"})
    private User user;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private TimerState state = TimerState.IDLE;

    private Instant startedAt;
    private Instant pausedAt;
    private Instant resumedAt;
    private Instant stoppedAt;

    @Builder.Default
    private Long totalDurationSeconds = 0L;

    @Builder.Default
    private String timezone = "UTC";

    private String notes;

    @Builder.Default
    private Boolean billable = false;

    @Column(updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
