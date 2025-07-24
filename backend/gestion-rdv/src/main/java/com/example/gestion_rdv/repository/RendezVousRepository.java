package com.example.gestion_rdv.repository;

import com.example.gestion_rdv.model.RDV;
import com.example.gestion_rdv.model.StatutRDV;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface RendezVousRepository extends JpaRepository<RDV, Long> {

	long countByVisiteurIdUtilisateurAndStatut(Long visiteurId, StatutRDV statut);

	long countByVisiteurIdUtilisateur(Long visiteurId);

	@Query("SELECT r.statut as statut, COUNT(r) as count FROM RDV r WHERE r.visiteur.idUtilisateur = :visiteurId GROUP BY r.statut")
	List<Map<String, Object>> countRendezVousByStatutForVisiteur(@Param("visiteurId") Long visiteurId);

	@Query("SELECT FUNCTION('TO_CHAR', r.date, 'YYYY-MM') as mois, COUNT(r) as count " + "FROM RDV r "
			+ "WHERE r.visiteur.idUtilisateur = :visiteurId AND r.date >= :startDate " + "GROUP BY mois "
			+ "ORDER BY mois")
	List<Map<String, Object>> countMonthlyActivityForVisiteur(@Param("visiteurId") Long visiteurId,
			@Param("startDate") LocalDateTime startDate);

	@Query("SELECT r FROM RDV r WHERE r.employee.idUtilisateur = :employeeId "
			+ "AND r.statut = 'VALIDE' AND r.date >= CURRENT_TIMESTAMP")
	List<RDV> findFutureValidatedAppointmentsByEmployee(@Param("employeeId") Long employeeId);

	// POUR retourner la liste des rendez-vous d'un visiteur
	List<RDV> findByVisiteurIdUtilisateurOrderByDateDesc(Long visiteurId);

	// Pour compter les rendez-vous d'un employee
	long countByEmployeeIdUtilisateurAndStatut(Long employeeId, StatutRDV statut);

	List<RDV> findByEmployeeIdUtilisateurAndDateBetween(Long employeeId, LocalDateTime start, LocalDateTime end);
	
	//pour retourner les rendez-vous avec statut validé d'un employé
	List<RDV> findByEmployeeIdUtilisateurAndStatutAndDateBetweenOrderByDateAsc(Long employeeId, StatutRDV statut,
			LocalDateTime start, LocalDateTime end);

	// Pour trouver tous les rendez-vous d'un employé
    @Query("SELECT r FROM RDV r " +
            "JOIN FETCH r.visiteur v " + // Récupère le visiteur en même temps
            "JOIN FETCH r.employee e " + // Récupère l'employé en même temps
            "WHERE r.employee.idUtilisateur = :employeeId ORDER BY r.date DESC")
     List<RDV> findDemandesForEmployeeWithDetails(@Param("employeeId") Long employeeId);

	// Pour récupérer les rendez-vous d'un employé dans une plage de date
	List<RDV> findByEmployeeIdUtilisateurAndDateBetweenOrderByDateAsc(Long employeeId, LocalDateTime start,
			LocalDateTime end);

	// Trouve tous les RDV pour un service donné à une date spécifique.

	@Query("SELECT r FROM RDV r WHERE r.employee.service.id = :serviceId AND r.date BETWEEN :startOfDay AND :endOfDay")
	List<RDV> findAppointmentsByServiceAndDate(@Param("serviceId") Long serviceId,
			@Param("startOfDay") LocalDateTime startOfDay, @Param("endOfDay") LocalDateTime endOfDay);

    // Pour le graphique Doughnut
	@Query("SELECT r.statut as statut, COUNT(r) as count FROM RDV r WHERE r.employee.idUtilisateur = :employeeId GROUP BY r.statut")
	List<Map<String, Object>> countRendezVousByStatutForEmployee(@Param("employeeId") Long employeeId);

   // Pour le graphique en Barres
	@Query("SELECT r FROM RDV r WHERE r.employee.idUtilisateur = :employeeId AND r.date >= :startDate AND r.date < :endDate")
	List<RDV> findAppointmentsForNext7Days(@Param("employeeId") Long employeeId,
			@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
	
	//Trouve tous les rendez-vous avec un statut spécifique dans une plage de dates(utile pour rappeler les utilisateurs de leurs rendez-vous proches)
	List<RDV> findByStatutAndDateBetween(StatutRDV statut, LocalDateTime start, LocalDateTime end);
	
	//Pour trouver les rendez-vous qui sont besoin d'un rapport et  aussi les rdv terminé
	@Query("SELECT r FROM RDV r WHERE r.employee.idUtilisateur = :employeeId " +
		       "AND r.date < CURRENT_TIMESTAMP " +
		       "AND (r.statut = 'VALIDE' OR r.statut = 'TERMINE') " +
		       "ORDER BY r.date DESC")
		List<RDV> findPastAppointmentsForReport(@Param("employeeId") Long employeeId);
}