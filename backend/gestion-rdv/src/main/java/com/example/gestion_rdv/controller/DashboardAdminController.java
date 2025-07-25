package com.example.gestion_rdv.controller;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*") // autorise l'accès depuis React

public class DashboardAdminController {
	@Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private VisitRepository visitRepository;

    // 👥 Total des employés
    @GetMapping("/employees/count")
    public long getEmployeeCount() {
        return employeeRepository.count();
    }

    // 📋 Visiteurs aujourd’hui
    @GetMapping("/visits/today")
    public long getTodayVisits() {
        LocalDate today = LocalDate.now();
        return visitRepository.countByVisitDate(today);
    }

    // 📊 Taux de satisfaction (exemple fixe ici)
    @GetMapping("/satisfaction")
    public int getSatisfactionRate() {
        return 98; // Tu peux remplacer par une logique réelle si tu as une table de feedback
    }

    // 🕒 Temps d’attente moyen (exemple fixe ici)
    @GetMapping("/waiting-time")
    public int getAverageWaitingTime() {
        return 4; // minutes, remplace par un vrai calcul si tu as les données
    }

    // 📅 Dernières visites (top 5)
    @GetMapping("/visits/recent")
    public List<VisitDTO> getRecentVisits() {
        List<Visit> visits = visitRepository.findTop5ByOrderByVisitDateDesc();
        return visits.stream().map(visit -> new VisitDTO(
            visit.getVisitorName(),
            visit.getVisitDate().toString(),
            visit.getVisitedPerson()
        )).collect(Collectors.toList());
    }
}
