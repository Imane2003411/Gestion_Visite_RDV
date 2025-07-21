package com.example.gestion_rdv.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Entity
@Table(name = "visiteurs")
@Data
@EqualsAndHashCode(callSuper = true) // Important pour l'héritage avec Lombok
@PrimaryKeyJoinColumn(name = "utilisateur_id") 
public class Visiteur extends Utilisateur {
	String CIN;
	String tele;
}
