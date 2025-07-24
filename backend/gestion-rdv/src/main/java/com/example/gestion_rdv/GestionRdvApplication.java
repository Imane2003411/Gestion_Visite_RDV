package com.example.gestion_rdv;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
//Pour Activer la Planification des Tâches
@EnableScheduling 
public class GestionRdvApplication {

	public static void main(String[] args) {
		SpringApplication.run(GestionRdvApplication.class, args);
	}

}
