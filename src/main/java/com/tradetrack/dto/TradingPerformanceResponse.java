
package com.tradetrack.dto;

import java.math.BigDecimal;

public class TradingPerformanceResponse {

    private Long totalTrades;
    private Long winningTrades;
    private Long losingTrades;
    private Long breakevenTrades;

    private BigDecimal winRate;
    private BigDecimal grossPnl;
    private BigDecimal totalCharges;
    private BigDecimal netPnl;

    public TradingPerformanceResponse(
            Long totalTrades,
            Long winningTrades,
            Long losingTrades,
            Long breakevenTrades,
            BigDecimal winRate,
            BigDecimal grossPnl,
            BigDecimal totalCharges,
            BigDecimal netPnl) {

        this.totalTrades = totalTrades;
        this.winningTrades = winningTrades;
        this.losingTrades = losingTrades;
        this.breakevenTrades = breakevenTrades;
        this.winRate = winRate;
        this.grossPnl = grossPnl;
        this.totalCharges = totalCharges;
        this.netPnl = netPnl;
    }

    public Long getTotalTrades() {
        return totalTrades;
    }

    public Long getWinningTrades() {
        return winningTrades;
    }

    public Long getLosingTrades() {
        return losingTrades;
    }

    public Long getBreakevenTrades() {
        return breakevenTrades;
    }

    public BigDecimal getWinRate() {
        return winRate;
    }

    public BigDecimal getGrossPnl() {
        return grossPnl;
    }

    public BigDecimal getTotalCharges() {
        return totalCharges;
    }

    public BigDecimal getNetPnl() {
        return netPnl;
    }
}
