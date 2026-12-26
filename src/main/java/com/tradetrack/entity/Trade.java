package com.tradetrack.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import com.tradetrack.entity.TradingCategory;

@Entity
@Table(name = "trades")
public class Trade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trading_account_id", nullable = false)
    private TradingAccount tradingAccount;

    @Column(nullable = false, length = 20)
    private String stockSymbol;

    @Column(nullable = false, length = 100)
    private String stockName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    private TradingCategory tradingCategory = TradingCategory.INTRADAY;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TradeDirection direction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private TradeStatus status;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal entryPrice;

    @Column(precision = 19, scale = 4)
    private BigDecimal exitPrice;

    @Column(nullable = false)
    private Instant entryAt;

    private Instant exitAt;

    @Column(precision = 19, scale = 4)
    private BigDecimal grossPnl;

    @Column(precision = 19, scale = 4)
    private BigDecimal totalCharges;

    @Column(precision = 19, scale = 4)
    private BigDecimal netPnl;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    @Column(length = 1000)
    private String entryReason;

    @Column(length = 1000)
    private String exitReason;

    @Column(length = 500)
    private String strategy;

    @Column(length = 2000)
    private String lessonsLearned;

    @Column(length = 2000)
    private String mistakesMade;

    public TradingCategory getTradingCategory() {
        return tradingCategory;
    }

    public void setTradingCategory(TradingCategory tradingCategory) {
        this.tradingCategory = tradingCategory;
    }


    public String getEntryReason() {
        return entryReason;
    }

    public void setEntryReason(String entryReason) {
        this.entryReason = entryReason;
    }

    public String getExitReason() {
        return exitReason;
    }

    public void setExitReason(String exitReason) {
        this.exitReason = exitReason;
    }

    public String getStrategy() {
        return strategy;
    }

    public void setStrategy(String strategy) {
        this.strategy = strategy;
    }

    public String getLessonsLearned() {
        return lessonsLearned;
    }

    public void setLessonsLearned(String lessonsLearned) {
        this.lessonsLearned = lessonsLearned;
    }

    public String getMistakesMade() {
        return mistakesMade;
    }

    public void setMistakesMade(String mistakesMade) {
        this.mistakesMade = mistakesMade;
    }

    public Trade() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();

        if (entryAt == null) {
            entryAt = Instant.now();
        }

        if (status == null) {
            status = TradeStatus.OPEN;
        }

        if (totalCharges == null) {
            totalCharges = BigDecimal.ZERO;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public TradingAccount getTradingAccount() {
        return tradingAccount;
    }

    public void setTradingAccount(TradingAccount tradingAccount) {
        this.tradingAccount = tradingAccount;
    }

    public String getStockSymbol() {
        return stockSymbol;
    }

    public void setStockSymbol(String stockSymbol) {
        this.stockSymbol = stockSymbol;
    }

    public String getStockName() {
        return stockName;
    }

    public void setStockName(String stockName) {
        this.stockName = stockName;
    }

    public TradeDirection getDirection() {
        return direction;
    }

    public void setDirection(TradeDirection direction) {
        this.direction = direction;
    }

    public TradeStatus getStatus() {
        return status;
    }

    public void setStatus(TradeStatus status) {
        this.status = status;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getEntryPrice() {
        return entryPrice;
    }

    public void setEntryPrice(BigDecimal entryPrice) {
        this.entryPrice = entryPrice;
    }

    public BigDecimal getExitPrice() {
        return exitPrice;
    }

    public void setExitPrice(BigDecimal exitPrice) {
        this.exitPrice = exitPrice;
    }

    public Instant getEntryAt() {
        return entryAt;
    }

    public void setEntryAt(Instant entryAt) {
        this.entryAt = entryAt;
    }

    public Instant getExitAt() {
        return exitAt;
    }

    public void setExitAt(Instant exitAt) {
        this.exitAt = exitAt;
    }

    public BigDecimal getGrossPnl() {
        return grossPnl;
    }

    public void setGrossPnl(BigDecimal grossPnl) {
        this.grossPnl = grossPnl;
    }

    public BigDecimal getTotalCharges() {
        return totalCharges;
    }

    public void setTotalCharges(BigDecimal totalCharges) {
        this.totalCharges = totalCharges;
    }

    @Column(precision = 19, scale = 4)
    private BigDecimal brokerage;

    @Column(precision = 19, scale = 4)
    private BigDecimal transactionCharges;

    @Column(precision = 19, scale = 4)
    private BigDecimal stt;

    @Column(precision = 19, scale = 4)
    private BigDecimal stampDuty;

    @Column(precision = 19, scale = 4)
    private BigDecimal sebiCharges;

    @Column(precision = 19, scale = 4)
    private BigDecimal ipftCharges;

    @Column(precision = 19, scale = 4)
    private BigDecimal gst;

    public BigDecimal getBrokerage() {
        return brokerage;
    }

    public void setBrokerage(BigDecimal brokerage) {
        this.brokerage = brokerage;
    }

    public BigDecimal getTransactionCharges() {
        return transactionCharges;
    }

    public void setTransactionCharges(BigDecimal transactionCharges) {
        this.transactionCharges = transactionCharges;
    }

    public BigDecimal getStt() {
        return stt;
    }

    public void setStt(BigDecimal stt) {
        this.stt = stt;
    }

    public BigDecimal getStampDuty() {
        return stampDuty;
    }

    public void setStampDuty(BigDecimal stampDuty) {
        this.stampDuty = stampDuty;
    }

    public BigDecimal getSebiCharges() {
        return sebiCharges;
    }

    public void setSebiCharges(BigDecimal sebiCharges) {
        this.sebiCharges = sebiCharges;
    }

    public BigDecimal getIpftCharges() {
        return ipftCharges;
    }

    public void setIpftCharges(BigDecimal ipftCharges) {
        this.ipftCharges = ipftCharges;
    }

    public BigDecimal getGst() {
        return gst;
    }

    public void setGst(BigDecimal gst) {
        this.gst = gst;
    }

    public BigDecimal getNetPnl() {
        return netPnl;
    }

    public void setNetPnl(BigDecimal netPnl) {
        this.netPnl = netPnl;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
