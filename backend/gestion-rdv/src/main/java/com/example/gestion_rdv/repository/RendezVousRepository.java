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
	
	
	//Pour trouver tous les rendez-vous d'un employé
	List<RDV> findByEmployeeIdUtilisateurOrderByDateDesc(Long employeeId);
	
	//Pour récupérer les rendez-vous d'un employé dans une plage de date
	List<RDV> findByEmployeeIdUtilisateurAndDateBetweenOrderByDateAsc(Long employeeId, LocalDateTime start, LocalDateTime end);
}