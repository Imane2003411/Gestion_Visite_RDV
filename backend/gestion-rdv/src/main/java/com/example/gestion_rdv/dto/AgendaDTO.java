package com.example.gestion_rdv.dto;

import java.util.List;
import java.util.Map;

import lombok.Data;

@Data
public class AgendaDTO {
    // Clé: "YYYY-MM-DD", Valeur: ["09:00", "09:30"] ou ["all"]
    private Map<String, List<String>> blockedSlots;
}
