package com.pms.controller;

import com.pms.dto.request.ProjectRequest;
import com.pms.dto.response.ApiResponse;
import com.pms.entity.*;
import com.pms.security.SecurityUtil;
import com.pms.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
@Tag(name = "Projects")
@SecurityRequirement(name = "bearerAuth")
public class ProjectController {

    private final ProjectService projectService;
    private final SecurityUtil securityUtil;

    @GetMapping
    @Operation(summary = "Get all projects for current user")
    public ApiResponse<List<Project>> getProjects() {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success(projectService.getUserProjects(userId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new project")
    public ApiResponse<Project> createProject(@Valid @RequestBody ProjectRequest request) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Project created", projectService.createProject(request, userId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get project by ID")
    public ApiResponse<Project> getProject(@PathVariable UUID id) {
        return ApiResponse.success(projectService.getProject(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update project")
    public ApiResponse<Project> updateProject(@PathVariable UUID id, @Valid @RequestBody ProjectRequest request) {
        UUID userId = securityUtil.getCurrentUserId();
        return ApiResponse.success("Project updated", projectService.updateProject(id, request, userId));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete project")
    public ApiResponse<Void> deleteProject(@PathVariable UUID id) {
        projectService.deleteProject(id);
        return ApiResponse.success("Project deleted", null);
    }

    @GetMapping("/{id}/members")
    @Operation(summary = "Get project members")
    public ApiResponse<List<ProjectMember>> getMembers(@PathVariable UUID id) {
        return ApiResponse.success(projectService.getProjectMembers(id));
    }
}
