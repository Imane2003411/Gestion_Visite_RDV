package com.example.gestion_rdv.auth;

import lombok.*;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class RegisterRequest {
    private String prenom;
    private String nom;
    private String email;
    private String password;
    private String cin;
    private String tele;
}