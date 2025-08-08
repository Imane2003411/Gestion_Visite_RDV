package com.example.gestion_rdv.service;

import java.time.LocalDate;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.gestion_rdv.auth.AuthenticationResponse;
import com.example.gestion_rdv.auth.LoginRequest;
import com.example.gestion_rdv.auth.RegisterRequest;
import com.example.gestion_rdv.model.Role;
import com.example.gestion_rdv.model.Utilisateur;
import com.example.gestion_rdv.model.Visit;
import com.example.gestion_rdv.model.Visiteur;
import com.example.gestion_rdv.repository.UtilisateurRepository;
import com.example.gestion_rdv.repository.VisitRepository;
import com.example.gestion_rdv.repository.VisiteurRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
	private final VisitRepository visitRepository;
    private final VisiteurRepository visiteurRepository; // On enregistre des Visiteurs
    private final PasswordEncoder passwordEncoder; //pour crypter le mot de passe BCrypt
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UtilisateurRepository utilisateurRepository;
    public AuthenticationResponse register(RegisterRequest request) {
        // Crée un objet Visiteur
        Visiteur visiteur = new Visiteur();
        visiteur.setPrenom(request.getPrenom());
        visiteur.setNom(request.getNom());
        visiteur.setEmail(request.getEmail());
        visiteur.setCIN(request.getCin());      
        visiteur.setTele(request.getTele());
        visiteur.setMotPasse(passwordEncoder.encode(request.getPassword()));
        visiteur.setRole(Role.ROLE_VISITEUR); 

        visiteurRepository.save(visiteur);
        Visiteur savedVisiteur = visiteurRepository.findByEmail(visiteur.getEmail())
        	    .orElseThrow(() -> new IllegalStateException("Visiteur non trouvé après enregistrement"));
        var jwtToken = jwtService.generateToken(visiteur);
        return AuthenticationResponse.builder()
        		.token(jwtToken)
        		.id(savedVisiteur.getIdUtilisateur())
        	    .nom(savedVisiteur.getNom())
        	    .prenom(savedVisiteur.getPrenom())
        	    .email(savedVisiteur.getEmail())
        	    .role(savedVisiteur.getRole().name())
        	    .build();
    }

    public AuthenticationResponse login(LoginRequest request) {
        // Authentifier l'utilisateur. Si les identifiants sont incorrects,
        //    cette ligne lancera une exception et la méthode s'arrêtera ici.
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getEmail(),
                request.getPassword()
            )
        );

        // Si l'authentification a réussi, récupérer l'entité complète de l'utilisateur.
        //    On utilise findByEmail car c'est notre "username"
        Utilisateur user = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalStateException("Utilisateur non trouvé après une authentification réussie."));

        // Générer le token JWT pour cet utilisateur.
        String jwtToken = jwtService.generateToken(user);
        
        
        // ✅ Vérifie si l'utilisateur est un visiteur
        if (user.getRole() == Role.ROLE_VISITEUR) {
            Visit visit = new Visit();
            visit.setVisitorName(user.getNom()); // ou user.getFullName()
            visit.setVisitDate(LocalDate.now()); // ou LocalDateTime.now()
            visit.setVisitedPerson("Page d'accueil"); // ou autre texte selon ton design

            visitRepository.save(visit); // Enregistre la visite
        }

        // Construire et retourner la réponse complète.
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .id(user.getIdUtilisateur())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .email(user.getEmail())
                .role(user.getRole().name()) // .name() convertit l'enum en String (ex: "ROLE_VISITEUR")
                .build();
    }
}