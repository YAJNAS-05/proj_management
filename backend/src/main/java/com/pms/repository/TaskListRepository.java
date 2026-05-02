package com.pms.repository;
import com.pms.entity.TaskList;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface TaskListRepository extends JpaRepository<TaskList, UUID> {
    List<TaskList> findByProjectIdOrderByPosition(UUID projectId);
}
