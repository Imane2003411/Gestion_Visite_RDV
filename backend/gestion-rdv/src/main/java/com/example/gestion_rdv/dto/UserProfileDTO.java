package com.example.gestion_rdv.dto;
import lombok.*;
@Data @Builder
public class UserProfileDTO {
    private String nom;
    private String prenom;
    private String email;
    private String service; // Pour les employés
}
