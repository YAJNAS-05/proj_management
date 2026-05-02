package com.pms.dto.response;
import com.pms.entity.enums.UserRole;
import lombok.*;
import java.util.UUID;

@Data @Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    @Builder.Default
    private String tokenType = "Bearer";
    private UUID userId;
    private String email;
    private String fullName;
    private UserRole role;
    private String organizationId;
}
