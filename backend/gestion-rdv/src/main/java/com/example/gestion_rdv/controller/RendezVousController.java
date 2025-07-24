package com.example.gestion_rdv.controller;

import com.example.gestion_rdv.dto.RendezVousDTO;
import com.example.gestion_rdv.dto.RendezVousRequestDTO;
import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.service.RendezVousService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/rendezvous")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class RendezVousController {

    private final RendezVousService rendezVousService;
    
    @GetMapping("/creneaux")
    public ResponseEntity<List<String>> getAvailableSlots(
            @RequestParam Long serviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(rendezVousService.getAvailableSlots(serviceId, date));
    }

    @PostMapping(consumes = { "multipart/form-data" })
    public ResponseEntity<RDV> createRendezVous(
            @RequestPart("rdvData") RendezVousRequestDTO dto,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        RDV nouveauRdv = rendezVousService.createRendezVous(dto, file);
        return new ResponseEntity<>(nouveauRdv, HttpStatus.CREATED);
    }
    
    @GetMapping("/mes-rdv")
    public ResponseEntity<List<RendezVousDTO>> getMyRendezVous(Principal principal) {
        
        List<RendezVousDTO> mesRendezVous = rendezVousService.getMesRendezVous(principal.getName());
        return ResponseEntity.ok(mesRendezVous);
    }
}