package com.example.gestion_rdv.repository;



import com.example.gestion_rdv.model.Employee;
import com.example.gestion_rdv.model.ServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> { 
    List<Employee> findByService(ServiceEntity service);
    long countByServiceId(Long serviceId);
}