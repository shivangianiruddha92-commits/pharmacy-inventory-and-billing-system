package com.pharmacy.pharmacy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.pharmacy.pharmacy.entity.Bill;

public interface Billrepository extends JpaRepository<Bill, Integer> {

}