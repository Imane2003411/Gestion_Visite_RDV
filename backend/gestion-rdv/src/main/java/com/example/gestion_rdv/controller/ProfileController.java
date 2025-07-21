package com.example.gestion_rdv.controller;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import org.springframework.security.core.AuthenticationException;

import com.example.gestion_rdv.dto.ChangePasswordRequest;
import com.example.gestion_rdv.dto.UpdateProfileRequest;
import com.example.gestion_rdv.dto.UserProfileDTO;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.service.ProfileService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/profil")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class ProfileController {
    private final ProfileService profileService;
    
    @GetMapping("/me")
    public ResponseEntity<UserProfileDTO> getCurrentUserProfile(@AuthenticationPrincipal Utilisateur user) {
        return ResponseEntity.ok(profileService.getUserProfile(user));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileDTO> updateUserProfile(@AuthenticationPrincipal Utilisateur user, @Valid @RequestBody UpdateProfileRequest request) {
        Utilisateur updatedUser = profileService.updateUserProfile(user, request);
        return ResponseEntity.ok(profileService.getUserProfile(updatedUser));
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@AuthenticationPrincipal Utilisateur user, @Valid @RequestBody ChangePasswordRequest request) {
        try {
            profileService.changePassword(user, request);
            return ResponseEntity.ok("Mot de passe mis à jour avec succès.");
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("L'ancien mot de passe est incorrect.");
        }
    }
}