package com.example.gestion_rdv.auth;

import lombok.*;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class LoginRequest {
    private String email;
    private String password;
}
