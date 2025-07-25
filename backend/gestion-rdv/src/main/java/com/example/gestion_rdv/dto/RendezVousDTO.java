package com.example.gestion_rdv.dto;


import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class RendezVousDTO {
    private Long id;
    private String sujet;
    private String serviceNom;
    private LocalDateTime date;
    private String statut;
    private String motifRefus;
    private String motifReport;
    private String cheminFichier;
}