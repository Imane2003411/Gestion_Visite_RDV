package com.example.gestion_rdv.service;

import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.StatutRDV;
import com.example.gestion_rdv.repository.RendezVousRepository;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private static final Logger log = LoggerFactory.getLogger(ReminderService.class);
    private final RendezVousRepository rdvRepository;
    private final JavaMailSender mailSender;

    /*
     Tâche planifiée qui s'exécute tous les jours à 8h00 du matin.
     Elle recherche les rendez-vous validés pour le lendemain et envoie des rappels.
     Le format cron est : "seconde minute heure jour-du-mois mois jour-de-la-semaine"
     */
    @Scheduled(cron = "0 0 10 * * *")// S'exécute à 10:00:00 tous les jours
    @Transactional(readOnly = true)
    public void sendAppointmentReminders() {
        log.info("Début de la tâche planifiée : Envoi des rappels de rendez-vous.");

        // Définit la plage de dates pour "demain"
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        LocalDateTime startOfTomorrow = tomorrow.atStartOfDay();
        LocalDateTime endOfTomorrow = tomorrow.atTime(LocalTime.MAX);

        //Récupére les rendez-vous pertinents
        List<RDV> appointmentsForTomorrow = rdvRepository.findByStatutAndDateBetween(
                StatutRDV.VALIDE,
                startOfTomorrow,
                endOfTomorrow
        );

        log.info("{} rappels de rendez-vous à envoyer pour le {}.", appointmentsForTomorrow.size(), tomorrow);

        //Envoie les e-mails pour chaque rendez-vous
        for (RDV rdv : appointmentsForTomorrow) {
            sendReminderToVisitor(rdv);
            sendReminderToEmployee(rdv);
        }
        log.info("Fin de la tâche planifiée.");
    }

    private void sendReminderToVisitor(RDV rdv) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(rdv.getVisiteur().getEmail());
            message.setSubject("Rappel : Votre rendez-vous de demain");
            
            String text = String.format(
                "Bonjour %s,\n\nCeci est un rappel pour votre rendez-vous de demain.\n\n" +
                "  - Sujet : %s\n" +
                "  - Avec : %s\n" +
                "  - Date et Heure : %s\n\n" +
                "Nous vous attendons.\n\n" +
                "Cordialement,\nL'Agence Urbaine",
                rdv.getVisiteur().getNom(),
                rdv.getObjet(),
                rdv.getEmployee().getNom(),
                rdv.getDate().format(DateTimeFormatter.ofPattern("eeee dd MMMM yyyy 'à' HH:mm", Locale.FRENCH))
            );
            
            message.setText(text);
            mailSender.send(message);
            log.info("Rappel envoyé au visiteur : {}", rdv.getVisiteur().getEmail());
        } catch (MailException e) {
            log.error("Échec de l'envoi du rappel au visiteur {} pour le RDV ID {}", rdv.getVisiteur().getEmail(), rdv.getIdRDV(), e);
        }
    }

    private void sendReminderToEmployee(RDV rdv) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(rdv.getEmployee().getEmail());
            message.setSubject("Rappel : Rendez-vous de demain avec " + rdv.getVisiteur().getNom());
            
            String text = String.format(
                "Bonjour %s,\n\nCeci est un rappel pour votre rendez-vous de demain.\n\n" +
                "  - Sujet : %s\n" +
                "  - Avec : %s (%s)\n" +
                "  - Date et Heure : %s\n\n" +
                "Cordialement,\nL'équipe de l'Agence Urbaine",
                rdv.getEmployee().getPrenom(),
                rdv.getObjet(),
                rdv.getVisiteur().getPrenom() + " " + rdv.getVisiteur().getNom(),
                rdv.getVisiteur().getEmail(),
                rdv.getDate().format(DateTimeFormatter.ofPattern("eeee dd MMMM yyyy 'à' HH:mm", Locale.FRENCH))
            );
            
            message.setText(text);
            mailSender.send(message);
            log.info("Rappel envoyé à l'employé : {}", rdv.getEmployee().getEmail());
        } catch (MailException e) {
            log.error("Échec de l'envoi du rappel à l'employé {} pour le RDV ID {}", rdv.getEmployee().getEmail(), rdv.getIdRDV(), e);
        }
    }
}
