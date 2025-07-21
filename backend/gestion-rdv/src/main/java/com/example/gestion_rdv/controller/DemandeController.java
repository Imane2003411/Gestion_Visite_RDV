package com.example.gestion_rdv.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.gestion_rdv.dto.DemandeRDVDTO;
import com.example.gestion_rdv.dto.ReportRdvRequestDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.DemandeService;

import jakarta.validation.Valid;
import lombok.*;

@RestController
@RequestMapping("/api/employee/demandes")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYE')") // Sécurise tout le controller
public class DemandeController {

    private final DemandeService demandeService;
    private final UtilisateurRepository utilisateurRepository;

    @GetMapping
    public ResponseEntity<List<DemandeRDVDTO>> getMesDemandes(Principal principal) {
        Employee employee = (Employee) utilisateurRepository.findByEmail(principal.getName()).orElseThrow();
        return ResponseEntity.ok(demandeService.getDemandesPourEmploye(employee));
    }

    @PostMapping("/{id}/valider")
    public ResponseEntity<Void> validerRdv(@PathVariable Long id) {
        demandeService.validerRdv(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/refuser")
    public ResponseEntity<Void> refuserRdv(@PathVariable Long id, @RequestBody String motif) {
        demandeService.refuserRdv(id, motif);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{id}/reporter")
    public ResponseEntity<Void> reporterRdv(@PathVariable Long id, @Valid @RequestBody ReportRdvRequestDTO request) {
        demandeService.reporterRdv(id, request);
        return ResponseEntity.ok().build();
    }
}