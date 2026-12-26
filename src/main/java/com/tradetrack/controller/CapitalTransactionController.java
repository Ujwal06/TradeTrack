
package com.tradetrack.controller;

import com.tradetrack.dto.CapitalTransactionRequest;
import com.tradetrack.dto.CapitalTransactionResponse;
import com.tradetrack.entity.CapitalTransaction;
import com.tradetrack.service.CapitalTransactionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trading-accounts/{accountId}/capital-transactions")
public class CapitalTransactionController {

    private final CapitalTransactionService capitalTransactionService;

    public CapitalTransactionController(
            CapitalTransactionService capitalTransactionService) {
        this.capitalTransactionService = capitalTransactionService;
    }

    // Add deposit or withdraw capital
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CapitalTransactionResponse createTransaction(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long accountId,
            @Valid @RequestBody CapitalTransactionRequest request) {

        CapitalTransaction transaction =
                capitalTransactionService.createTransaction(
                        userId, accountId, request);

        return new CapitalTransactionResponse(
                transaction.getId(),
                transaction.getTradingAccount().getId(),
                transaction.getTransactionType(),
                transaction.getTradingMode(),
                transaction.getAmount(),
                transaction.getTransactionDate(),
                transaction.getNotes(),
                transaction.getCreatedAt()
        );
    }

    // Get capital transaction history
    @GetMapping
    public List<CapitalTransactionResponse> getTransactionHistory(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long accountId) {

        return capitalTransactionService.getTransactionHistory(
                userId, accountId);
    }
}
