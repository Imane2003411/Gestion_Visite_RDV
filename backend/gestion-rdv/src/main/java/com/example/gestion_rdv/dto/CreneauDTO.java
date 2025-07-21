package com.example.gestion_rdv.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data @AllArgsConstructor
public class CreneauDTO {
    private String date; // "Lundi 18 Décembre"
    private List<String> creneaux; // ["09:00", "10:30"]
}