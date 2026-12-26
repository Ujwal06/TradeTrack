package com.tradetrack.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class TradingAccountResponse {

    private Long id;
    private String brokerName;
    private String accountName;
    private BigDecimal intradayCapital;
    private BigDecimal swingCapital;
    private boolean active;
    private Instant createdAt;

    public TradingAccountResponse() {
    }

    public TradingAccountResponse(
            Long id,
            String brokerName,
            String accountName,
            BigDecimal intradayCapital,
            BigDecimal swingCapital,
            boolean active,
            Instant createdAt) {

        this.id = id;
        this.brokerName = brokerName;
        this.accountName = accountName;
        this.intradayCapital = intradayCapital;
        this.swingCapital = swingCapital;
        this.active = active;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getBrokerName() {
        return brokerName;
    }

    public String getAccountName() {
        return accountName;
    }

    public BigDecimal getIntradayCapital() {
        return intradayCapital;
    }

    public BigDecimal getSwingCapital() {
        return swingCapital;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}