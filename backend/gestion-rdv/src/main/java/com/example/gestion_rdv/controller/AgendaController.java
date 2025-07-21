package com.example.gestion_rdv.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.gestion_rdv.dto.AgendaDTO;
import com.example.gestion_rdv.dto.UpdateAgendaRequest;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.service.AgendaService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/employee/agenda")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@PreAuthorize("hasRole('EMPLOYE')")
public class AgendaController {

    private final AgendaService agendaService;
    private final UtilisateurRepository utilisateurRepository;

    @GetMapping
    public ResponseEntity<AgendaDTO> getMyAgenda(Principal principal) {
        Employee employee = (Employee) utilisateurRepository.findByEmail(principal.getName()).orElseThrow();
        return ResponseEntity.ok(agendaService.getAgendaForEmployee(employee));
    }

    @PostMapping
    public ResponseEntity<Void> updateMyAgenda(@RequestBody @Valid UpdateAgendaRequest request, Principal principal) {
        Employee employee = (Employee) utilisateurRepository.findByEmail(principal.getName()).orElseThrow();
        agendaService.updateAgendaForEmployee(employee, request);
        return ResponseEntity.ok().build();
    }
}