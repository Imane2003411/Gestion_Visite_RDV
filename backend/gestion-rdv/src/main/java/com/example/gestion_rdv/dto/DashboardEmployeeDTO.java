package com.example.gestion_rdv.dto;

import java.util.Map;
import lombok.*;
@Data @Builder
public class DashboardEmployeeDTO {
    private String nomCompletEmploye;
    private long rdvEnAttente;
    private long rdvAujourdhui;
    private long rdvCetteSemaine;
    private Map<String, Long> repartitionStatuts;
    private Map<String, Long> chargeHebdomadaire;
}
