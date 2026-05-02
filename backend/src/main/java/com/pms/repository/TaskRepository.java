package com.pms.repository;
import com.pms.entity.Task;
import com.pms.entity.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface TaskRepository extends JpaRepository<Task, UUID> {
    List<Task> findByProjectIdOrderByPosition(UUID projectId);
    List<Task> findByTaskListIdOrderByPosition(UUID taskListId);
    List<Task> findByAssigneeId(UUID assigneeId);
    List<Task> findByParentTaskId(UUID parentTaskId);
    long countByProjectIdAndStatus(UUID projectId, TaskStatus status);
}
