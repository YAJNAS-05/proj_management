package com.pms.controller;

import com.pms.dto.response.ApiResponse;
import com.pms.service.ReportService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@Tag(name = "Reports")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/time-tracking")
    public ApiResponse<Map<String, Object>> timeTracking(@RequestParam UUID projectId) {
        return ApiResponse.success(reportService.getTimeTrackingReport(projectId));
    }

    @GetMapping("/task-completion")
    public ApiResponse<Map<String, Object>> taskCompletion(@RequestParam UUID projectId) {
        return ApiResponse.success(reportService.getTaskCompletionReport(projectId));
    }
}
