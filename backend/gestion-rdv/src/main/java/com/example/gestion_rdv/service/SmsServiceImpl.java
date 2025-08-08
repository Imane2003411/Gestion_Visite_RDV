package com.example.gestion_rdv.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct; 
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsServiceImpl implements SmsService {

    private static final Logger logger = LoggerFactory.getLogger(SmsServiceImpl.class);

    // Injection des valeurs depuis le fichier application.properties
    // Spring va automatiquement lire les propriétés et les assigner à ces variables.
    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.phone-number}")
    private String fromPhoneNumber;

    /**
     * Cette méthode est annotée avec @PostConstruct.
     * Cela signifie que Spring l'exécutera automatiquement une seule fois, juste après
     * la création de ce service et l'injection des dépendances. C'est l'endroit parfait
     * pour initialiser le client Twilio.
     */
    @PostConstruct
    public void initTwilio() {
        try {
            Twilio.init(accountSid, authToken);
            logger.info("Service Twilio initialisé avec succès.");
        } catch (Exception e) {
            logger.error("Erreur lors de l'initialisation du service Twilio : {}", e.getMessage());
        }
    }

    @Override
    public void sendSms(String to, String messageBody) {
        // Le numéro de destination DOIT être au format E.164 (ex: +33612345678)
        // C'est une cause d'erreur fréquente si le format n'est pas bon.
        try {
            PhoneNumber toPhoneNumber = new PhoneNumber(to);
            PhoneNumber fromTwilioNumber = new PhoneNumber(fromPhoneNumber);

            Message message = Message.creator(
                    toPhoneNumber,    // Le numéro du destinataire
                    fromTwilioNumber, // notre numéro Twilio
                    messageBody       // Le contenu du message
            ).create();

            // On log le succès pour le suivi. Le SID est l'identifiant unique du message.
            logger.info("SMS envoyé avec succès ! SID du message : {}", message.getSid());

        } catch (Exception e) {
            // Si l'envoi échoue (numéro invalide, etc.), on log l'erreur pour pouvoir la corriger.
            logger.error("Erreur lors de l'envoi du SMS via Twilio à {}: {}", to, e.getMessage());
            
        }
    }
}