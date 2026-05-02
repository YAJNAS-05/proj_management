package com.pms.service;

import com.pms.dto.request.TaskRequest;
import com.pms.entity.*;
import com.pms.entity.enums.TaskStatus;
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
public class TaskService {

    private final TaskRepository taskRepository;
    private final TaskListRepository taskListRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final TimelineService timelineService;

    public Task createTask(UUID projectId, TaskRequest request, UUID creatorId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        User creator = userRepository.findById(creatorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Task.TaskBuilder builder = Task.builder()
            .project(project)
            .title(request.getTitle())
            .description(request.getDescription())
            .status(request.getStatus() != null ? request.getStatus() : TaskStatus.TODO)
            .priority(request.getPriority())
            .reporter(creator)
            .startDate(request.getStartDate())
            .dueDate(request.getDueDate())
            .estimatedHours(request.getEstimatedHours())
            .tags(request.getTags());

        if (request.getTaskListId() != null) {
            taskListRepository.findById(request.getTaskListId())
                .ifPresent(builder::taskList);
        }

        if (request.getParentTaskId() != null) {
            taskRepository.findById(request.getParentTaskId())
                .ifPresent(builder::parentTask);
        }

        if (request.getAssigneeId() != null) {
            userRepository.findById(request.getAssigneeId())
                .ifPresent(builder::assignee);
        }

        Task task = taskRepository.save(builder.build());

        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TASK")
            .entityId(task.getId())
            .project(project)
            .user(creator)
            .eventType("TASK_CREATED")
            .eventTimestamp(Instant.now())
            .newValue(Map.of("title", task.getTitle(), "status", task.getStatus().name()))
            .build());

        return task;
    }

    public List<Task> getProjectTasks(UUID projectId) {
        return taskRepository.findByProjectIdOrderByPosition(projectId);
    }

    public Task getTask(UUID taskId) {
        return taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    public Task updateTask(UUID taskId, TaskRequest request, UUID userId) {
        Task task = getTask(taskId);
        User user = userRepository.findById(userId).orElseThrow();

        String oldStatus = task.getStatus().name();
        String oldAssignee = task.getAssignee() != null ? task.getAssignee().getId().toString() : null;

        task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getStartDate() != null) task.setStartDate(request.getStartDate());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        if (request.getEstimatedHours() != null) task.setEstimatedHours(request.getEstimatedHours());
        if (request.getTags() != null) task.setTags(request.getTags());

        if (request.getAssigneeId() != null) {
            userRepository.findById(request.getAssigneeId()).ifPresent(task::setAssignee);
        }

        Task saved = taskRepository.save(task);

        // Log status change
        if (request.getStatus() != null && !oldStatus.equals(request.getStatus().name())) {
            timelineService.logEvent(TimelineEvent.builder()
                .entityType("TASK")
                .entityId(taskId)
                .project(task.getProject())
                .user(user)
                .eventType("STATUS_CHANGED")
                .eventTimestamp(Instant.now())
                .previousValue(Map.of("status", oldStatus))
                .newValue(Map.of("status", saved.getStatus().name()))
                .build());
        }

        return saved;
    }

    public Task updateStatus(UUID taskId, TaskStatus status, UUID userId) {
        Task task = getTask(taskId);
        String oldStatus = task.getStatus().name();
        task.setStatus(status);
        Task saved = taskRepository.save(task);

        User user = userRepository.findById(userId).orElseThrow();
        timelineService.logEvent(TimelineEvent.builder()
            .entityType("TASK")
            .entityId(taskId)
            .project(task.getProject())
            .user(user)
            .eventType("STATUS_CHANGED")
            .eventTimestamp(Instant.now())
            .previousValue(Map.of("status", oldStatus))
            .newValue(Map.of("status", status.name()))
            .build());

        return saved;
    }

    public List<Task> getSubtasks(UUID parentTaskId) {
        return taskRepository.findByParentTaskId(parentTaskId);
    }

    public Comment addComment(UUID taskId, String content, UUID userId) {
        Task task = getTask(taskId);
        User user = userRepository.findById(userId).orElseThrow();
        return commentRepository.save(Comment.builder()
            .task(task)
            .user(user)
            .content(content)
            .build());
    }

    public List<Comment> getComments(UUID taskId) {
        return commentRepository.findByTaskIdAndParentCommentIsNullOrderByCreatedAtAsc(taskId);
    }
}
