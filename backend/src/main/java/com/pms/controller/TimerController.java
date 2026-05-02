package com.pms.controller;

import com.pms.dto.response.ApiResponse;
import com.pms.entity.TimerSession;
import com.pms.security.SecurityUtil;
import com.pms.service.TimerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@Tag(name = "Timer")
@SecurityRequirement(name = "bearerAuth")
public class TimerController {

    private final TimerService timerService;
    private final SecurityUtil securityUtil;

    @PostMapping("/tasks/{taskId}/timer/start")
    @Operation(summary = "Start timer for a task")
    public ApiResponse<TimerSession> startTimer(
        @PathVariable UUID taskId,
        @RequestBody(required = false) Map<String, Object> body
    ) {
        UUID userId = securityUtil.getCurrentUserId();
        String notes = body != null ? (String) body.get("notes") : null;
        Boolean billable = body != null ? (Boolean) body.get("billable") : false;
        return ApiResponse.success("Timer started", timerService.startTimer(taskId, userId, notes, billable));
    }

    @PostMapping("/timer-sessions/{id}/pause")
    @Operation(summary = "Pause a running timer")
    public ApiResponse<TimerSession> pauseTimer(@PathVariable UUID id) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Timer paused", timerService.pauseTimer(id, userId));
    }

    @PostMapping("/timer-sessions/{id}/resume")
    @Operation(summary = "Resume a paused timer")
    public ApiResponse<TimerSession> resumeTimer(@PathVariable UUID id) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Timer resumed", timerService.resumeTimer(id, userId));
    }

    @PostMapping("/timer-sessions/{id}/stop")
    @Operation(summary = "Stop a timer session")
    public ApiResponse<TimerSession> stopTimer(@PathVariable UUID id) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Timer stopped", timerService.stopTimer(id, userId));
    }

    @GetMapping("/tasks/{taskId}/timer-sessions")
    @Operation(summary = "Get all timer sessions for a task")
    public ApiResponse<List<TimerSession>> getTaskTimers(@PathVariable UUID taskId) {
        return ApiResponse.success(timerService.getTaskTimerSessions(taskId));
    }

    @GetMapping("/timer-sessions/active")
    @Operation(summary = "Get current user's active timer")
    public ApiResponse<Optional<TimerSession>> getActiveTimer() {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success(timerService.getActiveTimer(userId));
    }

    @GetMapping("/timer-sessions/my")
    @Operation(summary = "Get current user's timer history")
    public ApiResponse<List<TimerSession>> getMyTimers() {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success(timerService.getUserTimerSessions(userId));
    }
}
