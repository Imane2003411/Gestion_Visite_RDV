package com.example.gestion_rdv.controller;

import com.example.gestion_rdv.repository.EmployeeRepository;
import com.example.gestion_rdv.repository.VisitRepository;
import com.example.gestion_rdv.model.Visit;
import com.example.gestion_rdv.dto.VisitDTO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*") // autorise l'accès depuis React
public class DashboardAdminController {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private VisitRepository visitRepository;

    // 👥 Total des employés
    @GetMapping("/employees/count")
    public long getEmployeeCount() {
        return employeeRepository.count();
    }

    // 📋 Visiteurs aujourd’hui
    @GetMapping("/visits/today")
    public long getTodayVisits() {
        LocalDate today = LocalDate.now();
        return visitRepository.countByVisitDate(today);
    }

    // 📊 Taux de satisfaction (exemple fixe ici)
    @GetMapping("/satisfaction")
    public int getSatisfactionRate() {
        return 98;
    }

    // 🕒 Temps d’attente moyen (exemple fixe ici)
    @GetMapping("/waiting-time")
    public int getAverageWaitingTime() {
        return 4;
    }

    // 📅 Dernières visites (top 5)
    @GetMapping("/visits/recent")
    public List<VisitDTO> getRecentVisits() {
        List<Visit> visits = visitRepository.findTop5ByOrderByVisitDateDesc();
        return visits.stream().map(visit -> new VisitDTO(
            visit.getVisitorName(),
            visit.getVisitDate().toString(),
            visit.getVisitedPerson()
        )).collect(Collectors.toList());
    }

    // ✅ Ajouter une visite (POST) — vérification du rôle ROLE_VISITEUR
    @PostMapping("/visits")
    public ResponseEntity<String> addVisit(@RequestBody VisitDTO visitDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utilisateur non authentifié");
        }

        boolean isVisiteur = authentication.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .anyMatch(role -> role.equals("ROLE_VISITEUR"));

        if (!isVisiteur) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Accès refusé : uniquement pour les visiteurs");
        }

        try {
            Visit visit = new Visit(
                visitDTO.getVisitorName(),
                LocalDate.parse(visitDTO.getVisitDate()),
                visitDTO.getVisitedPerson()
            );
            visitRepository.save(visit);
            return ResponseEntity.ok("Visite ajoutée avec succès.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                 .body("Erreur lors de l'ajout de la visite : " + e.getMessage());
        }
    }
}
