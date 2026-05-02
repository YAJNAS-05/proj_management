package com.pms.dto.request;
import com.pms.entity.enums.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Data
public class TaskRequest {
    @NotBlank
    private String title;
    private UUID taskListId;
    private UUID parentTaskId;
    private String description;
    private TaskStatus status = TaskStatus.TODO;
    private Priority priority = Priority.MEDIUM;
    private UUID assigneeId;
    private LocalDate startDate;
    private LocalDate dueDate;
    private BigDecimal estimatedHours;
    private List<String> tags;
    private Map<String, Object> customFields;
}
