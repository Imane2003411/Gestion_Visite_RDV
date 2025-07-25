package com.example.gestion_rdv.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.Indisponibilite;

public interface IndisponibiliteRepository extends JpaRepository<Indisponibilite, Long> {
    // Trouve toutes les indisponibilités pour un employé après une certaine date
    List<Indisponibilite> findByEmployeeAndDateJourAfter(Employee employee, LocalDate startDate);

    // Trouve une indisponibilité pour un employé à une date précise
    Optional<Indisponibilite> findByEmployeeAndDateJour(Employee employee, LocalDate date);
    
    //Trouve toutes les indisponibilités pour un service donné à une date précise.
    @Query("SELECT i FROM Indisponibilite i WHERE i.employee.service.id = :serviceId AND i.dateJour = :date")
    List<Indisponibilite> findByServiceIdAndDate(@Param("serviceId") Long serviceId, @Param("date") LocalDate date);
}