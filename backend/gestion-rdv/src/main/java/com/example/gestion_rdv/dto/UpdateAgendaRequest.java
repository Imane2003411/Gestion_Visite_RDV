package com.example.gestion_rdv.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateAgendaRequest {
    @NotNull private LocalDate date;
    private List<String> slots; // Peut être ["all"] ou une liste de créneaux
}