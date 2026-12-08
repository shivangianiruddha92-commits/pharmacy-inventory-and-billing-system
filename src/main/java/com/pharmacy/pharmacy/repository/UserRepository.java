package com.pharmacy.pharmacy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.pharmacy.pharmacy.entity.*;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByUsername(String username);

}