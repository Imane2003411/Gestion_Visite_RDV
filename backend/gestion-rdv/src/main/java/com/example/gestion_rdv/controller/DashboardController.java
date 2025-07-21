package com.example.gestion_rdv.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gestion_rdv.dto.DashboardDataDTO;
import com.example.gestion_rdv.dto.DashboardEmployeeDTO;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.DashboardService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class DashboardController {

 private final DashboardService dashboardService;
 private final UtilisateurRepository utilisateurRepository; // Pour récupérer l'objet complet

 @GetMapping("/visiteur")
 public ResponseEntity<DashboardDataDTO> getVisitorDashboard(Principal principal) {
     // On récupère l'email de l'utilisateur connecté via le Principal
     String userEmail = principal.getName(); 
     
     // On charge notre entité Utilisateur complète depuis la BDD
     Utilisateur visiteur = utilisateurRepository.findByEmail(userEmail)
             .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

     // On passe l'objet complet au service
     DashboardDataDTO data = dashboardService.getVisitorDashboardData(visiteur);
     return ResponseEntity.ok(data);
 }
 
 @GetMapping("/employee")
 public ResponseEntity<DashboardEmployeeDTO> getEmployeeDashboard(@AuthenticationPrincipal Utilisateur employee) {
     // Il faut caster, car @AuthenticationPrincipal renvoie UserDetails.
     // Une meilleure approche serait de récupérer l'objet complet via le repository.
     DashboardEmployeeDTO data = dashboardService.getEmployeeDashboardData(employee);
     return ResponseEntity.ok(data);
 }
}
