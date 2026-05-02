package com.pms.controller;

import com.pms.dto.response.ApiResponse;
import com.pms.entity.*;
import com.pms.repository.WorkspaceRepository;
import com.pms.security.SecurityUtil;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/workspaces")
@RequiredArgsConstructor
@Tag(name = "Workspaces")
@SecurityRequirement(name = "bearerAuth")
public class WorkspaceController {

    private final WorkspaceRepository workspaceRepository;
    private final SecurityUtil securityUtil;

    @GetMapping
    public ApiResponse<List<Workspace>> getWorkspaces() {
        User user = securityUtil.getCurrentUser();
        return ApiResponse.success(workspaceRepository.findByOrganizationId(user.getOrganization().getId()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Workspace> createWorkspace(@RequestBody Map<String, String> body) {
        User user = securityUtil.getCurrentUser();
        Workspace workspace = workspaceRepository.save(Workspace.builder()
            .organization(user.getOrganization())
            .name(body.get("name"))
            .color(body.getOrDefault("color", "#6366f1"))
            .icon(body.get("icon"))
            .createdBy(user)
            .build());
        return ApiResponse.success("Workspace created", workspace);
    }
}
