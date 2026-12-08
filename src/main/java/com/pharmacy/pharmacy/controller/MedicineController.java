package com.pharmacy.pharmacy.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;

import com.pharmacy.pharmacy.entity.Medicine;
import com.pharmacy.pharmacy.repository.MedicineRepository;

@RestController
@RequestMapping("/api/medicines")
@CrossOrigin
public class MedicineController {

    @Autowired
    private MedicineRepository repository;

    // Add Medicine
    @PostMapping
    public Medicine addMedicine(@RequestBody Medicine medicine) {
        return repository.save(medicine);
    }

    // View All Medicines
    @GetMapping
    public List<Medicine> getAllMedicines() {
        return repository.findAll();
    }

    // Update Medicine
    @PutMapping("/{id}")
    public Medicine updateMedicine(
            @PathVariable Long id,
            @RequestBody Medicine medicine) {

        Medicine existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found"));

        existing.setName(medicine.getName());
        existing.setPrice(medicine.getPrice());
        existing.setQuantity(medicine.getQuantity());
        existing.setManufacturer(medicine.getManufacturer());
        existing.setExpiry(medicine.getExpiry());

        return repository.save(existing);
    }

    // Delete Medicine
    @DeleteMapping("/{id}")
    public String deleteMedicine(@PathVariable Long id) {

        repository.deleteById(id);
        return "Medicine Deleted Successfully";
    }
}