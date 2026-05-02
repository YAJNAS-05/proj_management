package com.pms.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "task_lists")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class TaskList {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    @JsonIgnoreProperties({"workspace", "createdBy", "metadata", "description", "budget", "coverUrl"})
    private Project project;

    @Column(nullable = false)
    private String name;

    @Builder.Default
    private Integer position = 0;

    private String color;

    @Column(updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
