package com.example.gestion_rdv.service;


import com.example.gestion_rdv.dto.CreneauDTO;
import com.example.gestion_rdv.dto.EmployeePlanningDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.ServiceEntity;
import com.example.gestion_rdv.repository.EmployeeRepository;
import com.example.gestion_rdv.repository.RendezVousRepository;
import com.example.gestion_rdv.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlanningPublicService {

    private final EmployeeRepository employeeRepository;
    private final RendezVousRepository rdvRepository;
    private final ServiceRepository serviceRepository;

    public List<EmployeePlanningDTO> getPlanningsByService(Long serviceId) {
        ServiceEntity service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service non trouvé"));

        List<Employee> employees = employeeRepository.findByService(service);

        return employees.stream()
                .map(this::mapEmployeeToPlanningDTO)
                .collect(Collectors.toList());
    }

    private EmployeePlanningDTO mapEmployeeToPlanningDTO(Employee employee) {
        // Récupère tous les RDV validés et futurs pour cet employé
        List<RDV> rdvs = rdvRepository.findFutureValidatedAppointmentsByEmployee(employee.getIdUtilisateur());

        // Groupe les RDV par date
        Map<LocalDate, List<RDV>> rdvsByDate = rdvs.stream()
                .collect(Collectors.groupingBy(rdv -> rdv.getDate().toLocalDate()));

        // Transforme en DTO
        List<CreneauDTO> planning = rdvsByDate.entrySet().stream()
                .sorted(Map.Entry.comparingByKey()) // Trie les jours
                .map(entry -> {
                    String formattedDate = entry.getKey().format(DateTimeFormatter.ofPattern("eeee d MMMM", Locale.FRENCH));
                    List<String> creneaux = entry.getValue().stream()
                            .map(rdv -> rdv.getDate().format(DateTimeFormatter.ofPattern("HH:mm")))
                            .sorted()
                            .collect(Collectors.toList());
                    return new CreneauDTO(formattedDate, creneaux);
                })
                .collect(Collectors.toList());

        return new EmployeePlanningDTO(employee.getIdUtilisateur(), employee.getNom(), employee.getService().getNom(), planning);
    }
}