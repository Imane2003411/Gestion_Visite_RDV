package com.example.gestion_rdv.dto;


import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReportRdvRequestDTO {

    @NotNull(message = "La nouvelle date et heure ne peuvent pas être nulles.")
    @Future(message = "La nouvelle date doit être dans le futur.")
    private LocalDateTime nouvelleDateHeure;

    @NotBlank(message = "Le motif du report est obligatoire.")
    private String motif;
}
