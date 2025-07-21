package com.example.gestion_rdv.dto;

import java.util.Map;

import lombok.Builder;
import lombok.Data;

@Data
@Builder 
public class DashboardDataDTO {
 private String prenomVisiteur;
 private long rdvValides;
 private long rdvEnAttente;
 private long rdvRefuses;
 private long totalDemandes;

 private Map<String, Long> repartitionStatuts;
 private Map<String, Long> activiteMensuelle;
}