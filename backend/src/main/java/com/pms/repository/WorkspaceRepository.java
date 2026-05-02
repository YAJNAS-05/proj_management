package com.pms.repository;
import com.pms.entity.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface WorkspaceRepository extends JpaRepository<Workspace, UUID> {
    List<Workspace> findByOrganizationId(UUID orgId);
}
