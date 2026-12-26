package com.tradetrack.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class CreateTradingAccountRequest {

    @NotBlank(message = "Broker name is required")
    @Size(max = 100, message = "Broker name cannot exceed 100 characters")
    private String brokerName;

    @NotBlank(message = "Account name is required")
    @Size(max = 100, message = "Account name cannot exceed 100 characters")
    private String accountName;

    @NotNull(message = "Intraday capital is required")
    @DecimalMin(value = "0.00", message = "Intraday capital cannot be negative")
    private BigDecimal intradayCapital;

    @NotNull(message = "Swing capital is required")
    @DecimalMin(value = "0.00", message = "Swing capital cannot be negative")
    private BigDecimal swingCapital;

    public String getBrokerName() {
        return brokerName;
    }

    public void setBrokerName(String brokerName) {
        this.brokerName = brokerName;
    }

    public String getAccountName() {
        return accountName;
    }

    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }

    public BigDecimal getIntradayCapital() {
        return intradayCapital;
    }

    public void setIntradayCapital(BigDecimal intradayCapital) {
        this.intradayCapital = intradayCapital;
    }

    public BigDecimal getSwingCapital() {
        return swingCapital;
    }

    public void setSwingCapital(BigDecimal swingCapital) {
        this.swingCapital = swingCapital;
    }
}