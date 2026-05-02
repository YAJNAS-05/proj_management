package com.pms.dto.request;
import com.pms.entity.enums.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Data
public class ProjectRequest {
    @NotBlank
    private String name;
    @NotNull
    private UUID workspaceId;
    private String description;
    private ProjectStatus status = ProjectStatus.ACTIVE;
    private Priority priority = Priority.MEDIUM;
    private LocalDate startDate;
    private LocalDate dueDate;
    private BigDecimal budget;
    private String color;
    private List<UUID> memberIds;
    private List<String> tags;
}
