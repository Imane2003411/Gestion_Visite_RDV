package com.example.gestion_rdv.service;

import com.example.gestion_rdv.dto.RendezVousDTO;
import com.example.gestion_rdv.dto.RendezVousRequestDTO;
import com.example.gestion_rdv.model.*;
import com.example.gestion_rdv.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RendezVousService {

    private final RendezVousRepository rendezVousRepository;
    private final EmployeeRepository employeeRepository;
    private final ServiceRepository serviceRepository;
    private final IndisponibiliteRepository indisponibiliteRepository;
    private final UtilisateurRepository utilisateurRepository; // Dépendance nécessaire
    private final JavaMailSender mailSender;
    private final FileStorageService fileStorageService;
    private final Map<Long, AtomicInteger> nextEmployeeIndexByService = new ConcurrentHashMap<>();

    public List<String> getAvailableSlots(Long serviceId, LocalDate date) {
        if (date.getDayOfWeek() == DayOfWeek.SATURDAY || date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            return Collections.emptyList();
        }

        long totalEmployeesInService = employeeRepository.countByServiceId(serviceId);
        if (totalEmployeesInService == 0) {
            return Collections.emptyList(); // Si aucun employé dans le service, aucun créneau n'est disponible
        }

        // Définit tous les créneaux potentiels de la journée
        List<String> allPossibleSlots = Arrays.asList("08:30", "09:30", "10:00", "12:00", "14:00", "16:30");
        Set<String> availableSlots = new HashSet<>(allPossibleSlots);

        // Compte les indisponibilités par créneau
        List<Indisponibilite> indisponibilites = indisponibiliteRepository.findByServiceIdAndDate(serviceId, date);
        Map<String, Long> blockedCountBySlot = new HashMap<>();
        long employeesUnavailableAllDay = 0;

        for (Indisponibilite indispo : indisponibilites) {
            if ("all".equalsIgnoreCase(indispo.getCreneauxBloques())) {
                employeesUnavailableAllDay++;
            } else {
                Arrays.stream(indispo.getCreneauxBloques().split(","))
                      .forEach(slot -> blockedCountBySlot.merge(slot, 1L, Long::sum));
            }
        }
        
        // Compte les RDV déjà pris par créneau
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
        List<RDV> bookedAppointments = rendezVousRepository.findAppointmentsByServiceAndDate(serviceId, startOfDay, endOfDay);
        
        Map<String, Long> bookedCountBySlot = bookedAppointments.stream()
            .collect(Collectors.groupingBy(
                rdv -> rdv.getDate().format(DateTimeFormatter.ofPattern("HH:mm")),
                Collectors.counting()
            ));

        // Filtre les créneaux disponibles
        for (String slot : allPossibleSlots) {
            long specificSlotBlocks = blockedCountBySlot.getOrDefault(slot, 0L);
            long bookedCount = bookedCountBySlot.getOrDefault(slot, 0L);

            // Un créneau est indisponible si le nombre d'employés bloqués (toute la journée + ce créneau)
            // ajouté au nombre de RDV déjà pris atteint la capacité totale du service.
            if (employeesUnavailableAllDay + specificSlotBlocks + bookedCount >= totalEmployeesInService) {
                availableSlots.remove(slot);
            }
        }
        
        List<String> sortedAvailableSlots = new ArrayList<>(availableSlots);
        Collections.sort(sortedAvailableSlots);
        return sortedAvailableSlots;
    }

    public RDV createRendezVous(RendezVousRequestDTO dto, MultipartFile file) {
        // 1. Récupérer l'utilisateur connecté de manière robuste
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String userEmail;
        if (principal instanceof UserDetails) {
            userEmail = ((UserDetails) principal).getUsername();
        } else {
            userEmail = principal.toString();
        }

        Visiteur visiteur = (Visiteur) utilisateurRepository.findByEmail(userEmail)
            .orElseThrow(() -> new UsernameNotFoundException("Visiteur non trouvé avec l'email: " + userEmail));

        // 2. Le reste de la logique est identique
        ServiceEntity service = serviceRepository.findById(dto.getServiceId())
            .orElseThrow(() -> new EntityNotFoundException("Service non trouvé avec l'ID: " + dto.getServiceId()));
        
        Employee employeAssigne = getNextEmployeeByRoundRobin(service);

        RDV rdv = new RDV();
        rdv.setObjet(dto.getSujet()); 
        rdv.setStatut(StatutRDV.EN_ATTENTE);
        rdv.setVisiteur(visiteur);
        rdv.setEmployee(employeAssigne);
        rdv.setDate(LocalDateTime.of(LocalDate.parse(dto.getDate()), LocalTime.parse(dto.getCreneau())));

        if (file != null && !file.isEmpty()) {
            String fileName = fileStorageService.storeFile(file);
            rdv.setCheminFichier(fileName);
        }
        
        RDV savedRdv = rendezVousRepository.save(rdv);
        sendNewRdvNotificationEmail(savedRdv);
        return savedRdv;
    }

    private Employee getNextEmployeeByRoundRobin(ServiceEntity service) {
    	  List<Employee> employeesInService = employeeRepository.findByService(service);
          if (employeesInService.isEmpty()) {
              throw new RuntimeException("Aucun employé n'est disponible pour le service '" + service.getNom() + "'.");
          }
          AtomicInteger indexCounter = nextEmployeeIndexByService.computeIfAbsent(service.getId(), k -> new AtomicInteger(0));
          int employeeIndex = indexCounter.getAndIncrement() % employeesInService.size();
          return employeesInService.get(employeeIndex);
    }

    private void sendNewRdvNotificationEmail(RDV rdv) {
    	   try {
               SimpleMailMessage message = new SimpleMailMessage();
               message.setTo(rdv.getEmployee().getEmail());
               message.setSubject("Nouvelle demande de rendez-vous : " + rdv.getVisiteur().getNom());
               String text = String.format(
                   "Bonjour %s,\n\nVous avez une nouvelle demande de RDV de la part de %s.\n" +
                   "Sujet : %s\nDate et Heure : %s\n\n" +
                   "Veuillez vous connecter pour la traiter.",
                   rdv.getEmployee().getNom(),
                   rdv.getVisiteur().getNom(),
                   rdv.getObjet(),
                   rdv.getDate().format(DateTimeFormatter.ofPattern("dd MMMM yyyy 'à' HH:mm", Locale.FRENCH))
               );
               message.setText(text);
               mailSender.send(message);
           } catch (MailException e) {
               System.err.println("Erreur critique lors de l'envoi de l'email de notification : " + e.getMessage());
           }
    }
    
    public List<RendezVousDTO> getMesRendezVous(String userEmail) {
        Utilisateur visiteur = utilisateurRepository.findByEmail(userEmail)
            .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));
        
        List<RDV> rdvs = rendezVousRepository.findByVisiteurIdUtilisateurOrderByDateDesc(visiteur.getIdUtilisateur());
        return rdvs.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private RendezVousDTO mapToDTO(RDV rdv) {
        return RendezVousDTO.builder()
                .id(rdv.getIdRDV())
                .sujet(rdv.getObjet())
                .serviceNom(rdv.getEmployee().getService().getNom()) 
                .date(rdv.getDate())
                .statut(rdv.getStatut().name())
                .cheminFichier(rdv.getCheminFichier())
                .build();
    }
}