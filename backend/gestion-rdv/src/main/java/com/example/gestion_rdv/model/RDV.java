package com.example.gestion_rdv.model;


import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "rdv")
@Data
@NoArgsConstructor
public class RDV {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rdv")
    private Long idRDV;

    @ManyToOne(fetch = FetchType.LAZY) // Plusieurs RDV pour un employé
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY) // Plusieurs RDV pour un visiteur
    @JoinColumn(name = "visiteur_id", nullable = false)
    private Visiteur visiteur;


    @Column(columnDefinition = "TEXT")
    private String objet;

    @Column(name = "date_heure", nullable = false)
    private LocalDateTime date;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutRDV statut;
    
    @Column(name = "motif", columnDefinition = "TEXT", nullable = true)
    private String motif;
    
    @Column(name = "chemin_fichier")
    private String cheminFichier; 
    
    @Column(name = "compte_rendu", columnDefinition = "TEXT")
    private String compteRendu;
}
