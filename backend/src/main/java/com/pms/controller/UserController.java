package com.pms.controller;

import com.pms.dto.response.ApiResponse;
import com.pms.entity.User;
import com.pms.security.SecurityUtil;
import com.pms.service.UserService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "Users")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;
    private final SecurityUtil securityUtil;

    @GetMapping("/me")
    public ApiResponse<User> getMe() {
        return ApiResponse.success(securityUtil.getCurrentUser());
    }

    @PutMapping("/me")
    public ApiResponse<User> updateProfile(@RequestBody Map<String, String> body) {
        User user = securityUtil.getCurrentUser();
        return ApiResponse.success("Profile updated", userService.updateProfile(
            user.getId(),
            body.get("fullName"),
            body.get("timezone"),
            body.get("avatarUrl")
        ));
    }

    @GetMapping("/org")
    public ApiResponse<List<User>> getOrgUsers() {
        User currentUser = securityUtil.getCurrentUser();
        return ApiResponse.success(userService.getOrgUsers(currentUser.getOrganization().getId()));
    }
}
