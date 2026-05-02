package com.pms.controller;

import com.pms.dto.response.ApiResponse;
import com.pms.entity.TimelineEvent;
import com.pms.security.SecurityUtil;
import com.pms.service.TimelineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/timeline")
@RequiredArgsConstructor
@Tag(name = "Timeline")
@SecurityRequirement(name = "bearerAuth")
public class TimelineController {

    private final TimelineService timelineService;

    @GetMapping
    @Operation(summary = "Get timeline events for a project")
    public ApiResponse<Page<TimelineEvent>> getTimeline(
        @RequestParam(required = false) UUID projectId,
        @RequestParam(required = false) UUID entityId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "50") int size
    ) {
        if (projectId != null && from != null && to != null) {
            Instant fromInstant = from.atStartOfDay(java.time.ZoneOffset.UTC).toInstant();
            Instant toInstant = to.atTime(23, 59, 59).atOffset(java.time.ZoneOffset.UTC).toInstant();
            return ApiResponse.success(timelineService.getByProjectAndDateRange(projectId, fromInstant, toInstant, page, size));
        } else if (projectId != null) {
            return ApiResponse.success(timelineService.getByProject(projectId, page, size));
        } else if (entityId != null) {
            return ApiResponse.success(timelineService.getByEntity(entityId, page, size));
        }
        return ApiResponse.error("projectId or entityId required");
    }

    @GetMapping("/tasks/{taskId}")
    @Operation(summary = "Get timeline events for a specific task")
    public ApiResponse<Page<TimelineEvent>> getTaskTimeline(
        @PathVariable UUID taskId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "50") int size
    ) {
        return ApiResponse.success(timelineService.getByEntity(taskId, page, size));
    }
}
