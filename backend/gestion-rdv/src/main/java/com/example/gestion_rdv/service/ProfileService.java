package com.example.gestion_rdv.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.gestion_rdv.dto.ChangePasswordRequest;
import com.example.gestion_rdv.dto.UpdateProfileRequest;
import com.example.gestion_rdv.dto.UserProfileDTO;
import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.repository.UtilisateurRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProfileService {
    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public UserProfileDTO getUserProfile(Utilisateur user) {
        String serviceName = "";
        if (user instanceof Employee) {
            serviceName = ((Employee) user).getService() != null ? ((Employee) user).getService().getNom() : "Non assigné";
        }
        return UserProfileDTO.builder()
            .nom(user.getNom())
            .prenom(user.getPrenom())
            .email(user.getEmail())
            .service(serviceName)
            .build();
    }

    public Utilisateur updateUserProfile(Utilisateur user, UpdateProfileRequest request) {
        user.setNom(request.getNom());
        user.setPrenom(request.getPrenom());
        user.setEmail(request.getEmail()); // gére la vérification d'email si nécessaire
        return utilisateurRepository.save(user);
    }

    public void changePassword(Utilisateur user, ChangePasswordRequest request) {
        // Vérifier que l'ancien mot de passe est correct
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(user.getUsername(), request.getCurrentPassword())
        );
        // Mettre à jour avec le nouveau mot de passe haché
        user.setMotPasse(passwordEncoder.encode(request.getNewPassword()));
        utilisateurRepository.save(user);
    }
}