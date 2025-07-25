package com.example.gestion_rdv.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AjoutRapportRequestDTO {
    @NotBlank
    private String compteRendu;
}