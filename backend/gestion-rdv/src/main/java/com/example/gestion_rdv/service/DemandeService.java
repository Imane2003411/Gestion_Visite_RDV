package com.example.gestion_rdv.service;

// --- Imports pour la logique métier et les DTOs ---
import com.example.gestion_rdv.dto.DemandeRDVDTO;
import com.example.gestion_rdv.dto.MonPlanningDTO;
import com.example.gestion_rdv.dto.RdvDetailDTO;
import com.example.gestion_rdv.dto.RdvPourRapportDTO;
import com.example.gestion_rdv.dto.ReportRdvRequestDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.StatutRDV;
import com.example.gestion_rdv.repository.RendezVousRepository;

// --- Imports pour la gestion des erreurs et la persistance ---
import jakarta.persistence.EntityNotFoundException;

// --- Imports pour la gestion des e-mails ---
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

// --- Imports Spring et Lombok ---
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
// --- Imports pour la gestion des dates et de la collecte de données ---
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DemandeService {

    private final RendezVousRepository rdvRepository;
    private final JavaMailSender mailSender;

    /*
     * Récupère toutes les demandes de rendez-vous assignées à un employé spécifique.
     */
    public List<DemandeRDVDTO> getDemandesPourEmploye(Employee employe) {
        return rdvRepository.findDemandesForEmployeeWithDetails(employe.getIdUtilisateur())
            .stream()
            .map(this::mapToDemandeDTO)
            .collect(Collectors.toList());
    }

    /*
     * Valide un rendez-vous et notifie le visiteur par e-mail.
     */
    public RDV validerRdv(Long rdvId) {
        RDV rdv = rdvRepository.findById(rdvId)
                .orElseThrow(() -> new EntityNotFoundException("RDV non trouvé avec l'ID: " + rdvId));
        
        rdv.setStatut(StatutRDV.VALIDE);
        RDV savedRdv = rdvRepository.save(rdv);

        String subject = "Confirmation de votre rendez-vous";
        String body = String.format(
            "Bonjour %s,\n\nVotre demande de rendez-vous a été validée.\n\n" +
            "Détails du rendez-vous :\n" +
            "  - Sujet : %s\n" +
            "  - Avec : %s\n" +
            "  - Date et Heure : %s\n\n" +
            "Nous vous attendons.\n\n" +
            "Cordialement,\n L'Agence Urbaine",
            rdv.getVisiteur().getPrenom(),
            rdv.getObjet(),
            rdv.getEmployee().getNom(),
            rdv.getDate().format(DateTimeFormatter.ofPattern("dd MMMM yyyy 'à' HH:mm", Locale.FRENCH))
        );
        sendVisitorNotificationEmail(savedRdv, subject, body);

        return savedRdv;
    }

    /*
     * Refuse un rendez-vous avec un motif et notifie le visiteur.
     */
    public RDV refuserRdv(Long rdvId, String motif) {
        RDV rdv = rdvRepository.findById(rdvId)
                .orElseThrow(() -> new EntityNotFoundException("RDV non trouvé avec l'ID: " + rdvId));
        
        rdv.setStatut(StatutRDV.REFUSE);
        rdv.setMotif(motif);
        RDV savedRdv = rdvRepository.save(rdv);

        String subject = "Mise à jour de votre demande de rendez-vous";
        String body = String.format(
            "Bonjour %s,\n\nNous sommes au regret de vous informer que votre demande de rendez-vous concernant \"%s\" a été refusée.\n\n" +
            "Motif du refus : %s\n\n" +
            "Nous vous invitons à soumettre une nouvelle demande en tenant compte de ce motif.\n\n" +
            "Cordialement,\n L'Agence Urbaine",
            rdv.getVisiteur().getPrenom(),
            rdv.getObjet(),
            rdv.getMotif()
        );
        sendVisitorNotificationEmail(savedRdv, subject, body);
       
        return savedRdv;
    }
    
    /*
     * Reporte un rendez-vous à une nouvelle date et notifie le visiteur.
     */
    public RDV reporterRdv(Long rdvId, ReportRdvRequestDTO request) {
        RDV rdv = rdvRepository.findById(rdvId)
                .orElseThrow(() -> new EntityNotFoundException("Rendez-vous non trouvé avec l'ID: " + rdvId));

        rdv.setStatut(StatutRDV.REPORTE);
        rdv.setDate(request.getNouvelleDateHeure());
        rdv.setMotif(request.getMotif());
        RDV updatedRdv = rdvRepository.save(rdv);
        
        String subject = "Mise à jour de votre demande de rendez-vous";
        String body = String.format(
            "Bonjour %s,\n\nVotre rendez-vous concernant \"%s\" a été reporté.\n\n" +
            "Nouvelle date et heure : %s\n" +
            "Motif du report : %s\n\n" +
            "Si cette date ne vous convient pas, veuillez nous contacter ou soumettre une nouvelle demande.\n\n" +
            "Cordialement,\n L'Agence Urbaine",
            rdv.getVisiteur().getPrenom(),
            rdv.getObjet(),
            rdv.getDate().format(DateTimeFormatter.ofPattern("dd MMMM yyyy 'à' HH:mm", Locale.FRENCH)),
            rdv.getMotif()
        );
        sendVisitorNotificationEmail(updatedRdv, subject, body);
        
        return updatedRdv;
    }
    
    /*
     * Méthode privée pour mapper une entité RDV vers un DemandeRDVDTO.
     */
    private DemandeRDVDTO mapToDemandeDTO(RDV rdv) {
        return DemandeRDVDTO.builder()
            .id(rdv.getIdRDV())
            .visiteurNomComplet(rdv.getVisiteur().getPrenom() + " " + rdv.getVisiteur().getNom())
            .sujet(rdv.getObjet())
            .dateHeure(rdv.getDate())
            .statut(rdv.getStatut().name())
            .motif(rdv.getMotif())
            .build();
    }
    
    /*
     * Méthode privée et générique pour envoyer un email de notification au visiteur.
     */
    private void sendVisitorNotificationEmail(RDV rdv, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(rdv.getVisiteur().getEmail());
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (MailException e) {
            System.err.println("Erreur lors de l'envoi de l'email au visiteur " + rdv.getVisiteur().getEmail() + ": " + e.getMessage());
        }
    }
    
    
    
    //-------------Pour récupérer les rdv d'un employé-----------
    public MonPlanningDTO getMonPlanning(Employee employe) {
        Long employeeId = employe.getIdUtilisateur();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        LocalDateTime endOfWeek = startOfDay.plusDays(7);

        List<RDV> rdvsDeLaSemaine = rdvRepository
                .findByEmployeeIdUtilisateurAndStatutAndDateBetweenOrderByDateAsc(
                    employeeId, 
                    StatutRDV.VALIDE,
                    startOfDay, 
                    endOfWeek
                );

        long rdvAujourdhui = rdvsDeLaSemaine.stream().filter(rdv -> rdv.getDate().toLocalDate().isEqual(startOfDay.toLocalDate())).count();

        Map<String, List<RdvDetailDTO>> planningHebdomadaire = rdvsDeLaSemaine.stream()
            .collect(Collectors.groupingBy(
                rdv -> rdv.getDate().toLocalDate().format(DateTimeFormatter.ofPattern("eeee d MMMM yyyy", Locale.FRENCH)),
                Collectors.mapping(this::mapToRdvDetailDTO, Collectors.toList())
            ));
        
        return MonPlanningDTO.builder()
                .rdvAujourdhui(rdvAujourdhui)
                .rdvCetteSemaine(rdvsDeLaSemaine.size())
                .planningHebdomadaire(planningHebdomadaire)
                .build();
    }

    private RdvDetailDTO mapToRdvDetailDTO(RDV rdv) {
        return RdvDetailDTO.builder()
                .id(rdv.getIdRDV())
                .heure(rdv.getDate().format(DateTimeFormatter.ofPattern("HH:mm")))
                .visiteurNomComplet(rdv.getVisiteur().getPrenom() + " " + rdv.getVisiteur().getNom())
                .sujet(rdv.getObjet())
                .statut(rdv.getStatut().name())
                .cheminFichier(rdv.getCheminFichier())
                .build();
    }
    
    
    public List<RdvPourRapportDTO> getRdvsPourRapport(Employee employe) {
        return rdvRepository.findPastAppointmentsForReport(employe.getIdUtilisateur())
                .stream()
                .map(this::mapToRdvPourRapportDTO) 
                .collect(Collectors.toList());
    }
    private RdvPourRapportDTO mapToRdvPourRapportDTO(RDV rdv) {
        return RdvPourRapportDTO.builder()
            .id(rdv.getIdRDV())
            .date(rdv.getDate())
            .visiteurNomComplet(rdv.getVisiteur().getPrenom() + " " + rdv.getVisiteur().getNom())
            .sujet(rdv.getObjet())
            .compteRendu(rdv.getCompteRendu()) 
            .build();
    }
    public RDV ajouterCompteRendu(Long rdvId, String compteRendu) {
        RDV rdv = rdvRepository.findById(rdvId)
            .orElseThrow(() -> new EntityNotFoundException("RDV non trouvé"));
        
        // On vérifie que le RDV était bien validé et est passé
        if (rdv.getStatut() != StatutRDV.VALIDE || rdv.getDate().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("Impossible d'ajouter un rapport à ce rendez-vous.");
        }

        rdv.setCompteRendu(compteRendu);
        rdv.setStatut(StatutRDV.TERMINE); // Mise à jour du statut
        
        RDV savedRdv = rdvRepository.save(rdv);
        
        return savedRdv;
        }
    
    public RDV modifierCompteRendu(Long rdvId, String nouveauCompteRendu) {
        RDV rdv = rdvRepository.findById(rdvId)
                .orElseThrow(() -> new EntityNotFoundException("RDV non trouvé avec l'ID: " + rdvId));

        // On vérifie que le RDV est bien terminé pour pouvoir modifier le rapport
        if (rdv.getStatut() != StatutRDV.TERMINE) {
            throw new IllegalStateException("Impossible de modifier le rapport d'un rendez-vous non terminé.");
        }

        rdv.setCompteRendu(nouveauCompteRendu);
        
        return rdvRepository.save(rdv);
    }
}