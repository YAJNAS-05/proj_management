package com.pms.service;

import com.pms.dto.request.ProjectRequest;
import com.pms.entity.*;
import com.pms.entity.enums.UserRole;
import com.pms.exception.ResourceNotFoundException;
import com.pms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;
    private final ProjectMemberRepository memberRepository;
    private final TaskListRepository taskListRepository;
    private final TimelineService timelineService;

    public Project createProject(ProjectRequest request, UUID creatorId) {
        Workspace workspace = workspaceRepository.findById(request.getWorkspaceId())
            .orElseThrow(() -> new ResourceNotFoundException("Workspace not found"));
        User creator = userRepository.findById(creatorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Project project = projectRepository.save(Project.builder()
            .workspace(workspace)
            .name(request.getName())
            .description(request.getDescription())
            .status(request.getStatus())
            .priority(request.getPriority())
            .startDate(request.getStartDate())
            .dueDate(request.getDueDate())
            .budget(request.getBudget())
            .color(request.getColor() != null ? request.getColor() : "#6366f1")
            .createdBy(creator)
            .build());

        // Add creator as PROJECT_MANAGER
        memberRepository.save(ProjectMember.builder()
            .project(project)
            .user(creator)
            .role(UserRole.PROJECT_MANAGER)
            .build());

        // Add additional members
        if (request.getMemberIds() != null) {
            for (UUID memberId : request.getMemberIds()) {
                if (!memberId.equals(creatorId)) {
                    userRepository.findById(memberId).ifPresent(user ->
                        memberRepository.save(ProjectMember.builder()
                            .project(project)
                            .user(user)
                            .role(UserRole.MEMBER)
                            .build())
                    );
                }
            }
        }

        // Create default task lists
        String[] defaultLists = {"To Do", "In Progress", "In Review", "Done"};
        for (int i = 0; i < defaultLists.length; i++) {
            taskListRepository.save(TaskList.builder()
                .project(project)
                .name(defaultLists[i])
                .position(i)
                .build());
        }

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("PROJECT")
            .entityId(project.getId())
            .project(project)
            .user(creator)
            .eventType("PROJECT_CREATED")
            .eventTimestamp(Instant.now())
            .newValue(Map.of("name", project.getName(), "status", project.getStatus().name()))
            .build());

        return project;
    }

    public List<Project> getUserProjects(UUID userId) {
        return projectRepository.findByMemberId(userId);
    }

    public Project getProject(UUID projectId) {
        return projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    public Project updateProject(UUID projectId, ProjectRequest request, UUID userId) {
        Project project = getProject(projectId);
        Map<String, Object> oldValues = Map.of("name", project.getName(), "status", project.getStatus().name());

        project.setName(request.getName());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getStatus() != null) project.setStatus(request.getStatus());
        if (request.getPriority() != null) project.setPriority(request.getPriority());
        if (request.getStartDate() != null) project.setStartDate(request.getStartDate());
        if (request.getDueDate() != null) project.setDueDate(request.getDueDate());
        if (request.getBudget() != null) project.setBudget(request.getBudget());
        if (request.getColor() != null) project.setColor(request.getColor());

        Project saved = projectRepository.save(project);

        User user = userRepository.findById(userId).orElseThrow();
        timelineService.logEvent(TimelineEvent.builder()
            .entityType("PROJECT")
            .entityId(projectId)
            .project(project)
            .user(user)
            .eventType("PROJECT_UPDATED")
            .eventTimestamp(Instant.now())
            .previousValue(oldValues)
            .newValue(Map.of("name", saved.getName(), "status", saved.getStatus().name()))
            .build());

        return saved;
    }

    public void deleteProject(UUID projectId) {
        projectRepository.deleteById(projectId);
    }

    public List<ProjectMember> getProjectMembers(UUID projectId) {
        return memberRepository.findByProjectId(projectId);
    }

    public boolean isMember(UUID projectId, UUID userId) {
        return memberRepository.existsByProjectIdAndUserId(projectId, userId);
    }
}
