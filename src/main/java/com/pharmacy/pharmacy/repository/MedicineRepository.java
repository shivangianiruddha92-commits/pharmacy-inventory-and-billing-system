package com.pharmacy.pharmacy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.pharmacy.pharmacy.entity.Medicine;

public interface MedicineRepository
        extends JpaRepository<Medicine, Long> {

}