package com.example.gestion_rdv.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.gestion_rdv.dto.EmployeePlanningDTO;
import com.example.gestion_rdv.service.PlanningPublicService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/public/plannings")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class PlanningPublicController {

    private final PlanningPublicService planningService;

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<EmployeePlanningDTO>> getPlannings(@PathVariable Long serviceId) {
        return ResponseEntity.ok(planningService.getPlanningsByService(serviceId));
    }
}