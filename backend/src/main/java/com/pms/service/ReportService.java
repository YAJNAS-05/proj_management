package com.pms.service;

import com.pms.entity.enums.TaskStatus;
import com.pms.entity.enums.TimerState;
import com.pms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final TaskRepository taskRepository;
    private final TimerSessionRepository timerSessionRepository;
    private final ProjectRepository projectRepository;

    public Map<String, Object> getTimeTrackingReport(UUID projectId) {
        Long totalSeconds = timerSessionRepository.sumDurationByProjectId(projectId, TimerState.STOPPED);
        Map<String, Object> report = new HashMap<>();
        report.put("projectId", projectId);
        report.put("totalSeconds", totalSeconds != null ? totalSeconds : 0);
        report.put("totalHours", totalSeconds != null ? Math.round(totalSeconds / 3600.0 * 100.0) / 100.0 : 0);
        report.put("formattedTotal", formatSeconds(totalSeconds != null ? totalSeconds : 0));
        return report;
    }

    public Map<String, Object> getTaskCompletionReport(UUID projectId) {
        Map<String, Object> report = new HashMap<>();
        report.put("projectId", projectId);
        for (TaskStatus status : TaskStatus.values()) {
            report.put(status.name().toLowerCase() + "Count",
                taskRepository.countByProjectIdAndStatus(projectId, status));
        }
        return report;
    }

    private String formatSeconds(long seconds) {
        long hours = seconds / 3600;
        long minutes = (seconds % 3600) / 60;
        return String.format("%dh %02dm", hours, minutes);
    }
}
