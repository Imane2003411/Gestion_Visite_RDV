package com.example.gestion_rdv.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    // Adresse email de l’admin qui recevra les messages
    private final String adminEmail = "imaneelyamoudi2003@gmail.com";

    public void sendContactEmail(String nom, String email, String message) {
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(adminEmail);
        mail.setSubject("Nouveau message de contact de " + nom);
        
        String body = "Nom : " + nom + "\n" +
                      "Email : " + email + "\n" +
                      "Message :\n" + message;
        
        mail.setText(body);
        mailSender.send(mail);
    }
}
