
package com.tradetrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DailyPerformanceResponse {

    private LocalDate date;
    private Long totalTrades;
    private Long winningTrades;
    private Long losingTrades;
    private Long breakevenTrades;

    private BigDecimal grossPnl;
    private BigDecimal totalCharges;
    private BigDecimal netPnl;

    public DailyPerformanceResponse(
            LocalDate date,
            Long totalTrades,
            Long winningTrades,
            Long losingTrades,
            Long breakevenTrades,
            BigDecimal grossPnl,
            BigDecimal totalCharges,
            BigDecimal netPnl) {

        this.date = date;
        this.totalTrades = totalTrades;
        this.winningTrades = winningTrades;
        this.losingTrades = losingTrades;
        this.breakevenTrades = breakevenTrades;
        this.grossPnl = grossPnl;
        this.totalCharges = totalCharges;
        this.netPnl = netPnl;
    }

    public LocalDate getDate() {
        return date;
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
