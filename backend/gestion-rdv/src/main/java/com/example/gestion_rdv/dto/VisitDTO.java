package com.example.gestion_rdv.dto;

public class VisitDTO {
    private String visitorName;
    private String visitDate;
    private String visitedPerson;

    public VisitDTO(String visitorName, String visitDate, String visitedPerson) {
        this.visitorName = visitorName;
        this.visitDate = visitDate;
        this.visitedPerson = visitedPerson;
    }

    // Getters
    public String getVisitorName() { return visitorName; }
    public String getVisitDate() { return visitDate; }
    public String getVisitedPerson() { return visitedPerson; }
}
