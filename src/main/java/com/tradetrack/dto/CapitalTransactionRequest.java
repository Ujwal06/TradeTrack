package com.tradetrack.dto;

import com.tradetrack.entity.CapitalTransactionType;
import com.tradetrack.entity.TradingMode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CapitalTransactionRequest {

    @NotNull(message = "Transaction type is required")
    private CapitalTransactionType transactionType;

    @NotNull(message = "Trading mode is required")
    private TradingMode tradingMode;

    @NotNull(message = "Amount is required")
    @DecimalMin(
            value = "0.01",
            message = "Amount must be greater than zero"
    )
    private BigDecimal amount;

    private LocalDate transactionDate;

    @Size(max = 500, message = "Notes cannot exceed 500 characters")
    private String notes;

    public CapitalTransactionType getTransactionType() {
        return transactionType;
    }

    public void setTransactionType(
            CapitalTransactionType transactionType) {
        this.transactionType = transactionType;
    }

    public TradingMode getTradingMode() {
        return tradingMode;
    }

    public void setTradingMode(TradingMode tradingMode) {
        this.tradingMode = tradingMode;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDate getTransactionDate() {
        return transactionDate;
    }

    public void setTransactionDate(LocalDate transactionDate) {
        this.transactionDate = transactionDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}