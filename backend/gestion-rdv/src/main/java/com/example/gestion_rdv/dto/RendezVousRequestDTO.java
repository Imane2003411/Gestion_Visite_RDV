package com.example.gestion_rdv.dto;

import lombok.Data;

@Data
public class RendezVousRequestDTO {
    private Long serviceId; // L'ID du service choisi
    private String sujet;
    private String date;    // "YYYY-MM-DD"
    private String creneau; // "HH:mm"
}