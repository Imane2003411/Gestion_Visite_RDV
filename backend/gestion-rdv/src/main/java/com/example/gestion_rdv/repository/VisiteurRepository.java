package com.example.gestion_rdv.repository;

import org.springframework.stereotype.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.gestion_rdv.model.Visiteur;
@Repository
public interface VisiteurRepository extends JpaRepository<Visiteur, Long> {
    Optional<Visiteur> findByEmail(String email);
}

