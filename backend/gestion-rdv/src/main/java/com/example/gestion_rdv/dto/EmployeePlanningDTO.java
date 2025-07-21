package com.example.gestion_rdv.dto;

import java.util.List;

import lombok.*;
@Data @AllArgsConstructor
public class EmployeePlanningDTO {
    private Long id;
    private String nom;
    private String serviceNom;
    private List<CreneauDTO> planning;
}
