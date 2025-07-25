package com.example.gestion_rdv.controller;

import com.example.gestion_rdv.dto.ContactRequest;
import com.example.gestion_rdv.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = "http://localhost:3000")  // URL frontend React
public class ContactController {

    @Autowired
    private EmailService emailService;

    @PostMapping
    public ResponseEntity<String> handleContactForm(@RequestBody ContactRequest contactRequest) {
        try {
            emailService.sendContactEmail(
                contactRequest.getNom(),
                contactRequest.getEmail(),
                contactRequest.getMessage()
            );
            return ResponseEntity.ok("Email envoyé avec succès");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur lors de l'envoi de l'email");
        }
    }
}
