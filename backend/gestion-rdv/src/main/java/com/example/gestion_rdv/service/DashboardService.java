package com.example.gestion_rdv.service;

import com.example.gestion_rdv.dto.DashboardDataDTO;
import com.example.gestion_rdv.dto.DashboardEmployeeDTO;
import com.example.gestion_rdv.model.RDV;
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
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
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
        if (employee.getRole() != Role.ROLE_EMPLOYE && employee.getRole() != Role.ROLE_ADMIN) {
            throw new AccessDeniedException("Accès refusé.");
        }
        Long employeeId = employee.getIdUtilisateur();

        // --- KPIs (Cartes de stats) ---
        long rdvEnAttente = rendezVousRepository.countByEmployeeIdUtilisateurAndStatut(employeeId, StatutRDV.EN_ATTENTE);
        
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(23, 59, 59);
        long rdvAujourdhui = rendezVousRepository.findByEmployeeIdUtilisateurAndDateBetween(employeeId, startOfDay, endOfDay).size();
        
        LocalDateTime endOfWeek = startOfDay.plusDays(7);
        long rdvCetteSemaine = rendezVousRepository.findByEmployeeIdUtilisateurAndDateBetween(employeeId, startOfDay, endOfWeek).size();

        // --- Données pour le graphique Doughnut ---
        Map<String, Long> repartitionStatuts = rendezVousRepository.countRendezVousByStatutForEmployee(employeeId)
            .stream()
            .collect(Collectors.toMap(
                map -> ((StatutRDV) map.get("statut")).name(),
                map -> (Long) map.get("count")
            ));

        // --- Données pour le graphique en Barres ---
        List<RDV> nextWeekRdvs = rendezVousRepository.findAppointmentsForNext7Days(employeeId, startOfDay, endOfWeek);
        
        // On initialise une map avec les 7 prochains jours à 0 pour être sûr de les afficher tous
        Map<String, Long> chargeHebdomadaire = new LinkedHashMap<>(); // LinkedHashMap pour garder l'ordre
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("EEE d/M", Locale.FRENCH);
        for (int i = 0; i < 7; i++) {
            chargeHebdomadaire.put(LocalDate.now().plusDays(i).format(formatter), 0L);
        }
        
        // On remplit la map avec le nombre de RDV pour chaque jour
        nextWeekRdvs.forEach(rdv -> {
            String dayKey = rdv.getDate().toLocalDate().format(formatter);
            chargeHebdomadaire.computeIfPresent(dayKey, (key, value) -> value + 1);
        });

        // --- Construction du DTO final ---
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