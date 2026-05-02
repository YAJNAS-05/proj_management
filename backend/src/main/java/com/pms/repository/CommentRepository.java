package com.pms.repository;
import com.pms.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface CommentRepository extends JpaRepository<Comment, UUID> {
    List<Comment> findByTaskIdAndParentCommentIsNullOrderByCreatedAtAsc(UUID taskId);
}
