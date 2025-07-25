package com.example.gestion_rdv.repository;

public interface VisitRepository extends JpaRepository<Visit, Long> {
    long countByVisitDate(LocalDate date);
    List<Visit> findTop5ByOrderByVisitDateDesc();
}