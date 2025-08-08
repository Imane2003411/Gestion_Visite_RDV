package com.example.gestion_rdv.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "utilisateurs")
@Inheritance(strategy = InheritanceType.JOINED)
@Data
@NoArgsConstructor
public abstract class Utilisateur implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_utilisateur")
    private Long idUtilisateur;

    @Column(nullable = false)
    private String nom;
    @Column(nullable = false)
    private String prenom;
    
    private String telephone;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "mot_passe", nullable = false)
    private String motPasse;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;
    
    // méthodes de l'interface UserDetails 

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // retourne une liste contenant le rôle de l'utilisateur
        return List.of(new SimpleGrantedAuthority(role.name()));
    }

    @Override
    public String getPassword() {
        return motPasse;
    }

    @Override
    public String getUsername() {
        // On va utilisé l'email comme nom d'utilisateur unique
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true; // Compte jamais expiré
    }

    @Override
    public boolean isAccountNonLocked() {
        return true; // Compte jamais verrouillé
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true; // Identifiants jamais expirés
    }

    @Override
    public boolean isEnabled() {
        return true; // Compte toujours activé
    }
}