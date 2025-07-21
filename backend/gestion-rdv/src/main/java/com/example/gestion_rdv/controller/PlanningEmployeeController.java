package com.example.gestion_rdv.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.gestion_rdv.dto.MonPlanningDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.DemandeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/employee/planning")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYE')")
public class PlanningEmployeeController {
    
    private final DemandeService demandeService;
    private final UtilisateurRepository utilisateurRepository;

    @GetMapping("/me")
    public ResponseEntity<MonPlanningDTO> getMonPlanning(Principal principal) {
        Employee employee = (Employee) utilisateurRepository.findByEmail(principal.getName()).orElseThrow();
        return ResponseEntity.ok(demandeService.getMonPlanning(employee));
    }
}