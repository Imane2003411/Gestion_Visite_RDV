package com.example.gestion_rdv.dto;

import java.time.LocalDateTime;

import lombok.*;
@Data @Builder
public class DemandeRDVDTO {
 private Long id;
 private String visiteurNomComplet;
 private String sujet;
 private LocalDateTime dateHeure;
 private String statut;
 private String motif; // Pour le refus ou le report
}