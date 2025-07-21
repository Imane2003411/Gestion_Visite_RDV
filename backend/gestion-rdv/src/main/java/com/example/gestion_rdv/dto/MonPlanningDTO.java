package com.example.gestion_rdv.dto;

import java.util.List;
import java.util.Map;

import lombok.*;
@Data @Builder
public class MonPlanningDTO {
    private long rdvAujourdhui;
    private long rdvCetteSemaine;
    private Map<String, List<RdvDetailDTO>> planningHebdomadaire;
}
