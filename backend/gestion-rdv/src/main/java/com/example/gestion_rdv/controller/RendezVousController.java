package com.example.gestion_rdv.controller;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.gestion_rdv.dto.RendezVousDTO;
import com.example.gestion_rdv.dto.RendezVousRequestDTO;
import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.model.Visiteur;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.RendezVousService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/rendezvous")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class RendezVousController {
    private final RendezVousService rendezVousService;
    private final UtilisateurRepository utilisateurRepository; // Pour charger l'entité complète

    // Endpoint public pour les créneaux
    @GetMapping("/creneaux")
    public ResponseEntity<List<String>> getAvailableSlots(
            @RequestParam Long serviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(rendezVousService.getAvailableSlots(serviceId, date));
    }

    // Endpoint protégé pour la création, réservé aux VISITEURS
    @PostMapping
    @PreAuthorize("hasRole('VISITEUR')")
    public ResponseEntity<RDV> createRendezVous(@RequestBody RendezVousRequestDTO dto, Principal principal) {
        String userEmail = principal.getName();
        Visiteur visiteur = (Visiteur) utilisateurRepository.findByEmail(userEmail)
            .orElseThrow(() -> new UsernameNotFoundException("Visiteur non trouvé"));
        
        RDV nouveauRdv = rendezVousService.createRendezVous(dto, visiteur);
        return new ResponseEntity<>(nouveauRdv, HttpStatus.CREATED);
    }
    
    @GetMapping("/mes-rdv")
    @PreAuthorize("hasRole('VISITEUR')")
    public ResponseEntity<List<RendezVousDTO>> getMyRendezVous(Principal principal) {
        Utilisateur visiteur = utilisateurRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));
        List<RendezVousDTO> mesRendezVous = rendezVousService.getMesRendezVous(visiteur);
        return ResponseEntity.ok(mesRendezVous);
    }
}