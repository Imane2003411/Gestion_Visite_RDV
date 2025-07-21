package com.example.gestion_rdv.service;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.gestion_rdv.dto.AgendaDTO;
import com.example.gestion_rdv.dto.UpdateAgendaRequest;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.Indisponibilite;
import com.example.gestion_rdv.repository.IndisponibiliteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AgendaService {
    private final IndisponibiliteRepository indisponibiliteRepository;

    public AgendaDTO getAgendaForEmployee(Employee employee) {
        LocalDate today = LocalDate.now();
        List<Indisponibilite> indisponibilites = indisponibiliteRepository
            .findByEmployeeAndDateJourAfter(employee, today.minusDays(1)); // Récupère les indispo à partir d'aujourd'hui

        Map<String, List<String>> blockedSlotsMap = new HashMap<>();
        for (Indisponibilite indispo : indisponibilites) {
            if (indispo.getCreneauxBloques() != null && !indispo.getCreneauxBloques().isEmpty()) {
                String dateKey = indispo.getDateJour().toString();
                List<String> creneaux = Arrays.asList(indispo.getCreneauxBloques().split(","));
                blockedSlotsMap.put(dateKey, creneaux);
            }
        }
            AgendaDTO agenda = new AgendaDTO();
            agenda.setBlockedSlots(blockedSlotsMap);
            return agenda;
    }

    public void updateAgendaForEmployee(Employee employee, UpdateAgendaRequest request) {
        LocalDate date = request.getDate();
        Indisponibilite indisponibilite = indisponibiliteRepository
            .findByEmployeeAndDateJour(employee, date)
            .orElse(new Indisponibilite()); // Crée une nouvelle entrée si elle n'existe pas

        indisponibilite.setEmployee(employee);
        indisponibilite.setDateJour(date);

        if (request.getSlots() == null || request.getSlots().isEmpty()) {
            // Si la liste est vide, on supprime l'entrée d'indisponibilité pour ce jour
            if (indisponibilite.getId() != null) {
                indisponibiliteRepository.delete(indisponibilite);
            }
        } else {
            // Sinon, on joint la liste des créneaux en une seule chaîne
            String creneaux = String.join(",", request.getSlots());
            indisponibilite.setCreneauxBloques(creneaux);
            indisponibiliteRepository.save(indisponibilite);
        }
    }
}