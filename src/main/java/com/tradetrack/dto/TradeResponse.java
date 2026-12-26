
package com.tradetrack.dto;

import com.tradetrack.entity.TradeDirection;
import com.tradetrack.entity.TradeStatus;
import com.tradetrack.entity.TradingCategory;

import java.math.BigDecimal;
import java.time.Instant;

public class TradeResponse {

    private Long id;
    private Long tradingAccountId;
    private String stockSymbol;
    private String stockName;
    private TradingCategory tradingCategory;
    private TradeDirection direction;
    private TradeStatus status;
    private Integer quantity;
    private BigDecimal entryPrice;
    private BigDecimal exitPrice;
    private Instant entryAt;
    private Instant exitAt;

    private BigDecimal grossPnl;
    private BigDecimal totalCharges;
    private BigDecimal netPnl;

    private BigDecimal brokerage;
    private BigDecimal transactionCharges;
    private BigDecimal stt;
    private BigDecimal stampDuty;
    private BigDecimal sebiCharges;
    private BigDecimal ipftCharges;
    private BigDecimal gst;

    private String entryReason;
    private String exitReason;
    private String strategy;
    private String lessonsLearned;
    private String mistakesMade;

    public TradeResponse() {
    }

    public TradeResponse(
            Long id,
            Long tradingAccountId,
            String stockSymbol,
            String stockName,
            TradingCategory tradingCategory,
            TradeDirection direction,
            TradeStatus status,
            Integer quantity,
            BigDecimal entryPrice,
            BigDecimal exitPrice,
            Instant entryAt,
            Instant exitAt,
            BigDecimal grossPnl,
            BigDecimal totalCharges,
            BigDecimal netPnl,
            BigDecimal brokerage,
            BigDecimal transactionCharges,
            BigDecimal stt,
            BigDecimal stampDuty,
            BigDecimal sebiCharges,
            BigDecimal ipftCharges,
            BigDecimal gst,
            String entryReason,
            String exitReason,
            String strategy,
            String lessonsLearned,
            String mistakesMade) {

        this.id = id;
        this.tradingAccountId = tradingAccountId;
        this.stockSymbol = stockSymbol;
        this.stockName = stockName;
        this.tradingCategory = tradingCategory;
        this.direction = direction;
        this.status = status;
        this.quantity = quantity;
        this.entryPrice = entryPrice;
        this.exitPrice = exitPrice;
        this.entryAt = entryAt;
        this.exitAt = exitAt;

        this.grossPnl = grossPnl;
        this.totalCharges = totalCharges;
        this.netPnl = netPnl;

        this.brokerage = brokerage;
        this.transactionCharges = transactionCharges;
        this.stt = stt;
        this.stampDuty = stampDuty;
        this.sebiCharges = sebiCharges;
        this.ipftCharges = ipftCharges;
        this.gst = gst;

        this.entryReason = entryReason;
        this.exitReason = exitReason;
        this.strategy = strategy;
        this.lessonsLearned = lessonsLearned;
        this.mistakesMade = mistakesMade;
    }

    public Long getId() { return id; }
    public Long getTradingAccountId() { return tradingAccountId; }
    public String getStockSymbol() { return stockSymbol; }
    public String getStockName() { return stockName; }
    public TradingCategory getTradingCategory() { return tradingCategory; }
    public TradeDirection getDirection() { return direction; }
    public TradeStatus getStatus() { return status; }
    public Integer getQuantity() { return quantity; }
    public BigDecimal getEntryPrice() { return entryPrice; }
    public BigDecimal getExitPrice() { return exitPrice; }
    public Instant getEntryAt() { return entryAt; }
    public Instant getExitAt() { return exitAt; }

    public BigDecimal getGrossPnl() { return grossPnl; }
    public BigDecimal getTotalCharges() { return totalCharges; }
    public BigDecimal getNetPnl() { return netPnl; }

    public BigDecimal getBrokerage() { return brokerage; }
    public BigDecimal getTransactionCharges() { return transactionCharges; }
    public BigDecimal getStt() { return stt; }
    public BigDecimal getStampDuty() { return stampDuty; }
    public BigDecimal getSebiCharges() { return sebiCharges; }
    public BigDecimal getIpftCharges() { return ipftCharges; }
    public BigDecimal getGst() { return gst; }

    public String getEntryReason() { return entryReason; }
    public String getExitReason() { return exitReason; }
    public String getStrategy() { return strategy; }
    public String getLessonsLearned() { return lessonsLearned; }
    public String getMistakesMade() { return mistakesMade; }
}
