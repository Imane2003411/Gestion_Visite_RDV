package com.example.gestion_rdv.dto;
import lombok.*;
@Data @Builder
public class RdvDetailDTO {
    private Long id;
    private String heure; // "10:30"
    private String visiteurNomComplet;
    private String sujet;
    private String statut;
    private String cheminFichier;
}