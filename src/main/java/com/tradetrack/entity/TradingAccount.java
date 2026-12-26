package com.tradetrack.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
        name = "trading_accounts",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_broker_account",
                        columnNames = {"user_id", "broker_name", "account_name"}
                )
        }
)
public class TradingAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "broker_name", nullable = false, length = 100)
    private String brokerName;

    @Column(name = "account_name", nullable = false, length = 100)
    private String accountName;

    @Column(
            name = "intraday_capital",
            nullable = false,
            precision = 19,
            scale = 4
    )
    private BigDecimal intradayCapital = BigDecimal.ZERO;

    @Column(
            name = "swing_capital",
            nullable = false,
            precision = 19,
            scale = 4
    )
    private BigDecimal swingCapital = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public TradingAccount() {
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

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

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}