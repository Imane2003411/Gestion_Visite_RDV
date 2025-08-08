package com.example.gestion_rdv.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import com.example.gestion_rdv.model.Visit;


public interface VisitRepository extends JpaRepository<Visit, Long> {
    long countByVisitDate(LocalDate date);
    List<Visit> findTop5ByOrderByVisitDateDesc();
}