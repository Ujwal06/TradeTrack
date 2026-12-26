package com.tradetrack.dto;

import java.math.BigDecimal;

public class TradeChargeBreakdown {

    private final BigDecimal brokerage;
    private final BigDecimal transactionCharges;
    private final BigDecimal stt;
    private final BigDecimal stampDuty;
    private final BigDecimal sebiCharges;
    private final BigDecimal ipftCharges;
    private final BigDecimal gst;
    private final BigDecimal totalCharges;

    public TradeChargeBreakdown(
            BigDecimal brokerage,
            BigDecimal transactionCharges,
            BigDecimal stt,
            BigDecimal stampDuty,
            BigDecimal sebiCharges,
            BigDecimal ipftCharges,
            BigDecimal gst,
            BigDecimal totalCharges) {

        this.brokerage = brokerage;
        this.transactionCharges = transactionCharges;
        this.stt = stt;
        this.stampDuty = stampDuty;
        this.sebiCharges = sebiCharges;
        this.ipftCharges = ipftCharges;
        this.gst = gst;
        this.totalCharges = totalCharges;
    }

    public BigDecimal getBrokerage() {
        return brokerage;
    }

    public BigDecimal getTransactionCharges() {
        return transactionCharges;
    }

    public BigDecimal getStt() {
        return stt;
    }

    public BigDecimal getStampDuty() {
        return stampDuty;
    }

    public BigDecimal getSebiCharges() {
        return sebiCharges;
    }

    public BigDecimal getIpftCharges() {
        return ipftCharges;
    }

    public BigDecimal getGst() {
        return gst;
    }

    public BigDecimal getTotalCharges() {
        return totalCharges;
    }
}