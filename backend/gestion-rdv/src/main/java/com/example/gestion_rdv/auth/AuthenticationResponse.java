package com.example.gestion_rdv.auth;

import lombok.*;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class AuthenticationResponse {
    private String token;
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String role;
}