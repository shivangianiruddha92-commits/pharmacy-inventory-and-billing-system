package com.pharmacy.pharmacy.controller;

import org.springframework.web.bind.annotation.*;
import com.pharmacy.pharmacy.entity.Bill;
import com.pharmacy.pharmacy.repository.Billrepository;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "*")
public class BillController {

    private final Billrepository billRepository;

    public BillController(Billrepository billRepository) {
        this.billRepository = billRepository;
    }

    @PostMapping
    public Bill saveBill(@RequestBody Bill bill) {

        if (bill.getBillDate() == null) {
            bill.setBillDate(LocalDateTime.now());
        }

        return billRepository.save(bill);
    }

    @GetMapping
    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }
}