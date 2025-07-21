package com.example.gestion_rdv.model;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Entity
@Table(name = "employees")
@Data
@EqualsAndHashCode(callSuper = true)
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class Employee extends Utilisateur {
          String poste;
          String departement;
          
          @ManyToOne // Plusieurs employés peuvent appartenir à un service
          @JoinColumn(name = "service_id") // Nom de la colonne FK dans la table 'employees'
          private ServiceEntity service;
}
