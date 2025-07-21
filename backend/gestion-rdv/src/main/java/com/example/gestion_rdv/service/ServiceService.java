package com.example.gestion_rdv.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.gestion_rdv.dto.ServiceDTO;
import com.example.gestion_rdv.repository.ServiceRepository;

import lombok.RequiredArgsConstructor;



@Service
@RequiredArgsConstructor
public class ServiceService {
    private final ServiceRepository serviceRepository;
    
    public List<ServiceDTO> getAllServices() {
        return serviceRepository.findAll().stream()
            .map(service -> new ServiceDTO(service.getId(), service.getNom()))
            .collect(Collectors.toList());
    }
}