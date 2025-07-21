package com.example.gestion_rdv.service;

import com.example.gestion_rdv.dto.DashboardDataDTO;
import com.example.gestion_rdv.dto.DashboardEmployeeDTO;
import com.example.gestion_rdv.model.Role; 
import com.example.gestion_rdv.model.StatutRDV;
import com.example.gestion_rdv.model.Utilisateur; 
import com.example.gestion_rdv.repository.RendezVousRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RendezVousRepository rendezVousRepository;

    public DashboardDataDTO getVisitorDashboardData(Utilisateur visiteur) {
        
        if (visiteur.getRole() != Role.ROLE_VISITEUR) {
            throw new AccessDeniedException("Accès refusé. Seuls les visiteurs peuvent consulter ce tableau de bord.");
        }
        
        Long visiteurId = visiteur.getIdUtilisateur();

        
        long valides = rendezVousRepository.countByVisiteurIdUtilisateurAndStatut(visiteurId, StatutRDV.VALIDE);
        long enAttente = rendezVousRepository.countByVisiteurIdUtilisateurAndStatut(visiteurId, StatutRDV.EN_ATTENTE);
        long refuses = rendezVousRepository.countByVisiteurIdUtilisateurAndStatut(visiteurId, StatutRDV.REFUSE);
        long total = rendezVousRepository.countByVisiteurIdUtilisateur(visiteurId);

        Map<String, Long> repartitionStatuts = rendezVousRepository.countRendezVousByStatutForVisiteur(visiteurId)
                .stream()
                .collect(Collectors.toMap(
                        map -> ((StatutRDV) map.get("statut")).name(), 
                        map -> (Long) map.get("count")
                ));

        LocalDateTime sixMonthsAgo = LocalDateTime.now().minusMonths(6);
        Map<String, Long> activiteMensuelle = rendezVousRepository.countMonthlyActivityForVisiteur(visiteurId, sixMonthsAgo)
                .stream()
                .collect(Collectors.toMap(
                        map -> formatMonthYear((String) map.get("mois")),
                        map -> (Long) map.get("count")
                ));

        return DashboardDataDTO.builder()
                .prenomVisiteur(visiteur.getPrenom()) 
                .rdvValides(valides)
                .rdvEnAttente(enAttente)
                .rdvRefuses(refuses)
                .totalDemandes(total)
                .repartitionStatuts(repartitionStatuts)
                .activiteMensuelle(activiteMensuelle)
                .build();
    }
    
    private String formatMonthYear(String yearMonth) {
        String monthName = YearMonth.parse(yearMonth).getMonth()
                .getDisplayName(TextStyle.FULL, Locale.FRENCH);
        return monthName.substring(0, 1).toUpperCase() + monthName.substring(1);
    }
    
    
    
    public DashboardEmployeeDTO getEmployeeDashboardData(Utilisateur employee) {
        if (employee.getRole() != Role.ROLE_EMPLOYE) {
            throw new AccessDeniedException("Accès refusé.");
        }
        Long employeeId = employee.getIdUtilisateur();

        long rdvEnAttente = rendezVousRepository.countByEmployeeIdUtilisateurAndStatut(employeeId, StatutRDV.EN_ATTENTE);
        
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(23, 59, 59);
        long rdvAujourdhui = rendezVousRepository.findByEmployeeIdUtilisateurAndDateBetween(employeeId, startOfDay, endOfDay).size();
        
        LocalDateTime startOfWeek = startOfDay;
        LocalDateTime endOfWeek = startOfDay.plusDays(7);
        long rdvCetteSemaine = rendezVousRepository.findByEmployeeIdUtilisateurAndDateBetween(employeeId, startOfWeek, endOfWeek).size();

        // Logique pour les graphiques 
        Map<String, Long> repartitionStatuts = new HashMap<>(); // Placeholder
        Map<String, Long> chargeHebdomadaire = new HashMap<>(); // Placeholder
        
        return DashboardEmployeeDTO.builder()
                .nomCompletEmploye(employee.getPrenom() + " " + employee.getNom())
                .rdvEnAttente(rdvEnAttente)
                .rdvAujourdhui(rdvAujourdhui)
                .rdvCetteSemaine(rdvCetteSemaine)
                .repartitionStatuts(repartitionStatuts)
                .chargeHebdomadaire(chargeHebdomadaire)
                .build();
    }
}