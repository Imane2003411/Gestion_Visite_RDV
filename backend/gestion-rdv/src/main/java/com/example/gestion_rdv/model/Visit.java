package com.example.gestion_rdv.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Visit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String visitorName;

    private LocalDate visitDate;

    private String visitedPerson;

    // ✅ Constructeur par défaut requis par JPA
    public Visit() {}

    // ✅ Constructeur avec paramètres
    public Visit(String visitorName, LocalDate visitDate, String visitedPerson) {
        this.visitorName = visitorName;
        this.visitDate = visitDate;
        this.visitedPerson = visitedPerson;
    }

    // ✅ Getters et Setters
    public Long getId() {
        return id;
    }

    public String getVisitorName() {
        return visitorName;
    }

    public void setVisitorName(String visitorName) {
        this.visitorName = visitorName;
    }

    public LocalDate getVisitDate() {
        return visitDate;
    }

    public void setVisitDate(LocalDate visitDate) {
        this.visitDate = visitDate;
    }

    public String getVisitedPerson() {
        return visitedPerson;
    }

    public void setVisitedPerson(String visitedPerson) {
        this.visitedPerson = visitedPerson;
    }
}
