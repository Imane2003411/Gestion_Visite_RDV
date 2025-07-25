package com.example.gestion_rdv.dto;

import java.time.LocalDateTime;

import lombok.*;

@Data @Builder
public class RdvPourRapportDTO {
    private Long id;
    private LocalDateTime date;
    private String visiteurNomComplet;
    private String sujet;
    private String compteRendu; 
}