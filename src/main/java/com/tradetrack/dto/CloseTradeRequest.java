
package com.tradetrack.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class CloseTradeRequest {

    @NotNull(message = "Exit price is required")
    @DecimalMin(
            value = "0.0",
            inclusive = false,
            message = "Exit price must be greater than zero"
    )
    private BigDecimal exitPrice;

    public BigDecimal getExitPrice() {
        return exitPrice;
    }

    public void setExitPrice(BigDecimal exitPrice) {
        this.exitPrice = exitPrice;
    }
}
