
package com.tradetrack.dto;

import java.math.BigDecimal;

public class CloseTradeResponse {

    private TradeResponse trade;
    private String capitalType;
    private BigDecimal previousCapital;
    private BigDecimal updatedCapital;

    public CloseTradeResponse(
            TradeResponse trade,
            String capitalType,
            BigDecimal previousCapital,
            BigDecimal updatedCapital
    ) {
        this.trade = trade;
        this.capitalType = capitalType;
        this.previousCapital = previousCapital;
        this.updatedCapital = updatedCapital;
    }

    public TradeResponse getTrade() {
        return trade;
    }

    public String getCapitalType() {
        return capitalType;
    }

    public BigDecimal getPreviousCapital() {
        return previousCapital;
    }

    public BigDecimal getUpdatedCapital() {
        return updatedCapital;
    }
}