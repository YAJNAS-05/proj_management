package com.pms.controller;

import com.pms.dto.request.TaskRequest;
import com.pms.dto.response.ApiResponse;
import com.pms.entity.*;
import com.pms.entity.enums.TaskStatus;
import com.pms.security.SecurityUtil;
import com.pms.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@Tag(name = "Tasks")
@SecurityRequirement(name = "bearerAuth")
public class TaskController {

    private final TaskService taskService;
    private final SecurityUtil securityUtil;

    @GetMapping("/projects/{projectId}/tasks")
    @Operation(summary = "Get all tasks for a project")
    public ApiResponse<List<Task>> getProjectTasks(@PathVariable UUID projectId) {
        return ApiResponse.success(taskService.getProjectTasks(projectId));
    }

    @PostMapping("/projects/{projectId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a task in a project")
    public ApiResponse<Task> createTask(@PathVariable UUID projectId, @Valid @RequestBody TaskRequest request) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Task created", taskService.createTask(projectId, request, userId));
    }

    @GetMapping("/tasks/{id}")
    @Operation(summary = "Get task by ID")
    public ApiResponse<Task> getTask(@PathVariable UUID id) {
        return ApiResponse.success(taskService.getTask(id));
    }

    @PutMapping("/tasks/{id}")
    @Operation(summary = "Update task")
    public ApiResponse<Task> updateTask(@PathVariable UUID id, @Valid @RequestBody TaskRequest request) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Task updated", taskService.updateTask(id, request, userId));
    }

    @PatchMapping("/tasks/{id}/status")
    @Operation(summary = "Update task status")
    public ApiResponse<Task> updateStatus(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        UUID userId = securityUtil.getCurrentUserId();
        TaskStatus status = TaskStatus.valueOf(body.get("status"));
        return ApiResponse.success("Status updated", taskService.updateStatus(id, status, userId));
    }

    @GetMapping("/tasks/{id}/subtasks")
    @Operation(summary = "Get subtasks")
    public ApiResponse<List<Task>> getSubtasks(@PathVariable UUID id) {
        return ApiResponse.success(taskService.getSubtasks(id));
    }

    @GetMapping("/tasks/{id}/comments")
    @Operation(summary = "Get task comments")
    public ApiResponse<List<Comment>> getComments(@PathVariable UUID id) {
        return ApiResponse.success(taskService.getComments(id));
    }

    @PostMapping("/tasks/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add comment to task")
    public ApiResponse<Comment> addComment(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Comment added", taskService.addComment(id, body.get("content"), userId));
    }
}
