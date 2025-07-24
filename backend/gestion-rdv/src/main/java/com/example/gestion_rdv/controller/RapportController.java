package com.example.gestion_rdv.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gestion_rdv.dto.AjoutRapportRequestDTO;
import com.example.gestion_rdv.dto.RdvPourRapportDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.DemandeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/employee/rapports")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYE')")
public class RapportController {
    private final DemandeService demandeService;
    private final UtilisateurRepository utilisateurRepository;

    @GetMapping("/a-traiter")
    public ResponseEntity<List<RdvPourRapportDTO>> getRdvsPourRapport(Principal principal) {
        Employee employee = (Employee) utilisateurRepository.findByEmail(principal.getName()).orElseThrow();
        return ResponseEntity.ok(demandeService.getRdvsPourRapport(employee));
    }

    @PostMapping("/{rdvId}")
    public ResponseEntity<Void> ajouterRapport(@PathVariable Long rdvId, @RequestBody AjoutRapportRequestDTO request) {
        demandeService.ajouterCompteRendu(rdvId, request.getCompteRendu());
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{rdvId}")
    public ResponseEntity<Void> modifierRapport(@PathVariable Long rdvId, @RequestBody AjoutRapportRequestDTO request) {
        demandeService.modifierCompteRendu(rdvId, request.getCompteRendu());
        return ResponseEntity.ok().build();
    }
}