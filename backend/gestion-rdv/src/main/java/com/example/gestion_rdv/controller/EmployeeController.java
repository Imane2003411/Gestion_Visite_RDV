package com.example.gestion_rdv.controller;

import java.util.List;
import org.apache.commons.lang3.RandomStringUtils; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.Role;
import com.example.gestion_rdv.model.ServiceEntity;
import com.example.gestion_rdv.repository.EmployeeRepository;
import com.example.gestion_rdv.repository.ServiceRepository;
import com.example.gestion_rdv.service.SmsService; 

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private ServiceRepository serviceRepository; 

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private SmsService smsService; 

    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @PostMapping
    public Employee createEmployee(@RequestBody Employee employeeRequest) {
        // Valider les informations reçues
        if (employeeRequest.getPrenom() == null || employeeRequest.getNom() == null || employeeRequest.getService() == null) {
            throw new IllegalArgumentException("Le prénom, le nom et le service sont obligatoires.");
        }

        // Génére le mot de passe aléatoire (8 caractères alphanumériques)
        String generatedPassword = RandomStringUtils.randomAlphanumeric(8);

        // Générer l'email professionnel
        String email = employeeRequest.getPrenom().toLowerCase() + "." + employeeRequest.getNom().toLowerCase() + "@auf.ma";
        employeeRequest.setEmail(email);

        //Hacher et définir le mot de passe
        employeeRequest.setMotPasse(passwordEncoder.encode(generatedPassword));

        // Affecter le rôle par défaut
        employeeRequest.setRole(Role.ROLE_EMPLOYE);
        
        //  Associer le service
        ServiceEntity service = serviceRepository.findById(employeeRequest.getService().getId())
            .orElseThrow(() -> new IllegalArgumentException("Service non trouvé"));
        employeeRequest.setService(service);

        // Sauvegarder l'employé
        Employee savedEmployee = employeeRepository.save(employeeRequest);

        //  Envoyer le SMS
        String smsMessage = "Bienvenue chez AUF ! Votre compte a été créé. Email : " + email + ", Mot de passe : " + generatedPassword;
        smsService.sendSms(savedEmployee.getTelephone(), smsMessage);
        return savedEmployee;
    }

    @PutMapping("/{id}")
    public Employee updateEmployee(@PathVariable Long id, @RequestBody Employee updatedEmployee) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé avec l'id " + id));

        employee.setNom(updatedEmployee.getNom());
        employee.setPrenom(updatedEmployee.getPrenom());
        employee.setEmail(updatedEmployee.getEmail());
        employee.setTelephone(updatedEmployee.getTelephone());
        
        // Mettre à jour le service
        if(updatedEmployee.getService() != null && updatedEmployee.getService().getId() != null) {
             ServiceEntity service = serviceRepository.findById(updatedEmployee.getService().getId())
                .orElseThrow(() -> new IllegalArgumentException("Service non trouvé"));
             employee.setService(service);
        }

        // Mettre à jour le mot de passe seulement s'il est fourni
        if (updatedEmployee.getMotPasse() != null && !updatedEmployee.getMotPasse().isEmpty()) {
            employee.setMotPasse(passwordEncoder.encode(updatedEmployee.getMotPasse()));
        }
        
        return employeeRepository.save(employee);
    }

    @DeleteMapping("/{id}")
    public void deleteEmployee(@PathVariable Long id) {
        employeeRepository.deleteById(id);
    }
}