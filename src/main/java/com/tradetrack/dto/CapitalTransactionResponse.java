package com.tradetrack.dto;

import com.tradetrack.entity.CapitalTransactionType;
import com.tradetrack.entity.TradingMode;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class CapitalTransactionResponse {

    private Long id;
    private Long tradingAccountId;
    private CapitalTransactionType transactionType;
    private TradingMode tradingMode;
    private BigDecimal amount;
    private LocalDate transactionDate;
    private String notes;
    private Instant createdAt;

    public CapitalTransactionResponse(
            Long id,
            Long tradingAccountId,
            CapitalTransactionType transactionType,
            TradingMode tradingMode,
            BigDecimal amount,
            LocalDate transactionDate,
            String notes,
            Instant createdAt) {

        this.id = id;
        this.tradingAccountId = tradingAccountId;
        this.transactionType = transactionType;
        this.tradingMode = tradingMode;
        this.amount = amount;
        this.transactionDate = transactionDate;
        this.notes = notes;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getTradingAccountId() {
        return tradingAccountId;
    }

    public CapitalTransactionType getTransactionType() {
        return transactionType;
    }

    public TradingMode getTradingMode() {
        return tradingMode;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDate getTransactionDate() {
        return transactionDate;
    }

    public String getNotes() {
        return notes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}