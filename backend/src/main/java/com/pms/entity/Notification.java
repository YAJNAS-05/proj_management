package com.pms.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"organization", "passwordHash", "lastLoginAt", "isActive"})
    private User user;

    @Column(nullable = false, length = 100)
    private String type;

    private String title;
    private String message;
    private String entityType;
    private UUID entityId;

    @Builder.Default
    private Boolean isRead = false;

    @Column(updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
