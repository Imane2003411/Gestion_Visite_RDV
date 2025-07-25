package com.example.gestion_rdv.config;


import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {


    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                // --- Routes publiques ---
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/public/**").permitAll()
<<<<<<< HEAD
                .requestMatchers(HttpMethod.POST, "/api/contact").permitAll() 
                // --- Routes protégées pour les VISITEURS ---
                .requestMatchers(HttpMethod.POST, "/api/rendezvous").hasAuthority("ROLE_VISITEUR")
=======
                .requestMatchers(HttpMethod.GET, "/api/services").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/rendezvous/creneaux").permitAll()

                // --- Routes VISITEUR ---
                // C'est cette règle qui va maintenant protéger votre endpoint
                .requestMatchers(HttpMethod.POST, "/api/rendezvous").hasAuthority("ROLE_VISITEUR") 
>>>>>>> c51b9e3d8631225bbdd1801305dc8d6c819a2ca4
                .requestMatchers("/api/dashboard/visiteur").hasAuthority("ROLE_VISITEUR")
                .requestMatchers("/api/mes-rdv/**").hasAuthority("ROLE_VISITEUR") 
                
                // --- Routes EMPLOYÉ ---
                .requestMatchers("/api/employee/**").hasAuthority("ROLE_EMPLOYE")
             // On autorise les employés à télécharger les fichiers
                .requestMatchers("/api/files/download/**").hasAuthority("ROLE_EMPLOYE")
                // --- Routes PARTAGÉES ---
                .requestMatchers("/api/profil/**").hasAnyAuthority("ROLE_VISITEUR", "ROLE_EMPLOYE")
                
<<<<<<< HEAD
                // Toute autre requête non spécifiée ci-dessus nécessite une authentification
=======
>>>>>>> c51b9e3d8631225bbdd1801305dc8d6c819a2ca4
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
    
    /* Bean pour configurer la politique CORS (Cross-Origin Resource Sharing) de l'application.
      C'est essentiel pour autoriser le frontend (ex: React sur localhost:3000)
     à communiquer avec le backend (sur localhost:8083).
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Autorise l'origine de notre frontend React
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
        
        // Autorise les méthodes HTTP les plus courantes
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        
        // Autorise les en-têtes importants, notamment pour l'authentification et le type de contenu
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        
        // Autorise le navigateur à envoyer des informations d'authentification (comme les cookies ou les tokens)
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // Applique cette configuration à toutes les routes de l'API (celles qui commencent par "/api/")
        source.registerCorsConfiguration("/api/**", configuration);
        
        return source;
    }
}