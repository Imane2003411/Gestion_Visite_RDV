package com.example.gestion_rdv.service;

import com.example.gestion_rdv.dto.RendezVousDTO;
import com.example.gestion_rdv.dto.RendezVousRequestDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.ServiceEntity;
import com.example.gestion_rdv.model.StatutRDV;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.model.Visiteur;
import com.example.gestion_rdv.repository.EmployeeRepository;
import com.example.gestion_rdv.repository.RendezVousRepository;
import com.example.gestion_rdv.repository.ServiceRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RendezVousService {

    private final RendezVousRepository rendezVousRepository;
    private final EmployeeRepository employeeRepository;
    private final ServiceRepository serviceRepository;
    private final JavaMailSender mailSender;

    // Map pour stocker l'index du prochain employé à affecter pour chaque service.
    private final Map<Long, AtomicInteger> nextEmployeeIndexByService = new ConcurrentHashMap<>();

    public List<String> getAvailableSlots(Long serviceId, LocalDate date) {
        if (date.getDayOfWeek() == DayOfWeek.SATURDAY || date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            return Collections.emptyList();
        }
        return Arrays.asList("08:30", "09:30", "10:00", "12:00", "14:00", "16:30");
    }

    /* Crée un nouveau rendez-vous, l'affecte à un employé via la méthode Round-Robin,
       et envoie un email de notification.
     */
    public RDV createRendezVous(RendezVousRequestDTO dto, Visiteur visiteur) {
        // Valide que le service demandé existe
        ServiceEntity service = serviceRepository.findById(dto.getServiceId())
            .orElseThrow(() -> new EntityNotFoundException("Service non trouvé avec l'ID: " + dto.getServiceId()));

        // Assigne un employé en utilisant la stratégie Round-Robin
        Employee employeAssigne = getNextEmployeeByRoundRobin(service);

        // Crée et configure la nouvelle entité RDV
        RDV rdv = new RDV();
        rdv.setObjet(dto.getSujet()); 
        rdv.setStatut(StatutRDV.EN_ATTENTE);
        rdv.setVisiteur(visiteur);
        rdv.setEmployee(employeAssigne);
        rdv.setDate(LocalDateTime.of(LocalDate.parse(dto.getDate()), LocalTime.parse(dto.getCreneau())));

        // Sauvegarde le nouveau RDV en base de données
        RDV savedRdv = rendezVousRepository.save(rdv);

        // Envoye l'email de notification à l'employé affecté
        sendNewRdvNotificationEmail(savedRdv);
        
        return savedRdv;
    }

    /*
      Implémente la logique d'affectation "chacun son tour" (Round-Robin).
      @param service Le service pour lequel on cherche un employé.
      @return L'employé à qui le RDV doit être affecté.
     */
    private Employee getNextEmployeeByRoundRobin(ServiceEntity service) {
        List<Employee> employeesInService = employeeRepository.findByService(service);
        if (employeesInService.isEmpty()) {
            throw new RuntimeException("Aucun employé n'est disponible pour le service '" + service.getNom() + "'.");
        }

        // Récupère ou initialise le compteur pour ce service.
        // computeIfAbsent garantit qu'un seul compteur est créé par service, même avec plusieurs requêtes en parallèle.
        AtomicInteger indexCounter = nextEmployeeIndexByService.computeIfAbsent(
            service.getId(), 
            k -> new AtomicInteger(0)
        );

        // Calcule l'index de l'employé à choisir et incrémente le compteur pour la prochaine fois.
        // L'opérateur modulo (%) assure un retour à zéro lorsque la fin de la liste est atteinte.
        int employeeIndex = indexCounter.getAndIncrement() % employeesInService.size();
        
        return employeesInService.get(employeeIndex);
    }

    /*
      Construit et envoie un email de notification à un employé pour une nouvelle demande de RDV.
     */
    private void sendNewRdvNotificationEmail(RDV rdv) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(rdv.getEmployee().getEmail());
            message.setSubject("Nouvelle demande de rendez-vous : " + rdv.getVisiteur().getNom());
            
            String text = String.format(
                "Bonjour %s,\n\nVous avez une nouvelle demande de RDV de la part de %s.\n" +
                "Sujet : %s\nDate et Heure : %s\n\n" +
                "Veuillez vous connecter à l'application pour la traiter.",
                rdv.getEmployee().getNom(),
                rdv.getVisiteur().getNom(),
                rdv.getObjet(),
                rdv.getDate().format(DateTimeFormatter.ofPattern("dd MMMM yyyy 'à' HH:mm", Locale.FRENCH))
            );
            
            message.setText(text);
            mailSender.send(message);
        } catch (MailException e) {
            // Log l'erreur pour le débogage mais ne fait pas échouer la requête du visiteur.
            System.err.println("Erreur critique lors de l'envoi de l'email de notification : " + e.getMessage());
        }
    }
    
    
    
    //Pour la récupération des rendez-vous d'un visiteur
    public List<RendezVousDTO> getMesRendezVous(Utilisateur visiteur) {
        // on appelle le repository et on mappe les résultats.
        List<RDV> rdvs = rendezVousRepository.findByVisiteurIdUtilisateurOrderByDateDesc(visiteur.getIdUtilisateur());
        
        return rdvs.stream()
                   .map(this::mapToDTO)
                   .collect(Collectors.toList());
    }

    /*
     * Méthode privée pour convertir une entité RDV en un RendezVousDTO.
     C'est une bonne pratique pour ne pas exposer directement les entités JPA.
     @param rdv L'entité RDV à convertir.
     @return Le DTO correspondant.
     */
    private RendezVousDTO mapToDTO(RDV rdv) {
        return RendezVousDTO.builder()
                .id(rdv.getIdRDV())
                .sujet(rdv.getObjet())
                .serviceNom(rdv.getEmployee().getService().getNom()) 
                .date(rdv.getDate())
                .statut(rdv.getStatut().name())
                // .motifRefus(rdv.getMotifRefus())
                // .motifReport(rdv.getMotifReport())
                .build();
    }
}