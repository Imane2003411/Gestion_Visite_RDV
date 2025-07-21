package com.example.gestion_rdv.model;
import java.time.LocalDate;

import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name = "indisponibilites")
@Data @NoArgsConstructor
public class Indisponibilite {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(name = "date_jour", nullable = false)
    private LocalDate dateJour;

    @Column(name = "creneaux_bloques") // Peut être "all" ou "09:00,09:30,..."
    private String creneauxBloques;
}