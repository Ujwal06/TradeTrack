package com.tradetrack.service;

import com.tradetrack.dto.TradeChargeBreakdown;
import com.tradetrack.entity.TradeDirection;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class TradeChargeCalculator {

    private static final BigDecimal TWO = new BigDecimal("2");
    private static final BigDecimal TWENTY = new BigDecimal("20");

    private static final BigDecimal BROKERAGE_RATE = new BigDecimal("0.001");
    private static final BigDecimal NSE_TRANSACTION_RATE = new BigDecimal("0.0000307");
    private static final BigDecimal STT_RATE = new BigDecimal("0.00025");
    private static final BigDecimal STAMP_DUTY_RATE = new BigDecimal("0.00003");
    private static final BigDecimal SEBI_RATE = new BigDecimal("0.000001");
    private static final BigDecimal IPFT_RATE = new BigDecimal("0.000000001");
    private static final BigDecimal GST_RATE = new BigDecimal("0.18");

    public TradeChargeBreakdown calculateCharges(
            BigDecimal entryPrice,
            BigDecimal exitPrice,
            int quantity,
            TradeDirection direction) {

        BigDecimal qty = BigDecimal.valueOf(quantity);

        BigDecimal entryTurnover = entryPrice.multiply(qty);
        BigDecimal exitTurnover = exitPrice.multiply(qty);

        BigDecimal buyTurnover;
        BigDecimal sellTurnover;

        if (direction == TradeDirection.LONG) {
            buyTurnover = entryTurnover;
            sellTurnover = exitTurnover;
        } else {
            sellTurnover = entryTurnover;
            buyTurnover = exitTurnover;
        }

        BigDecimal brokerage = calculateBrokerage(entryTurnover)
                .add(calculateBrokerage(exitTurnover));

        BigDecimal transactionCharges = calculate(
                entryTurnover.add(exitTurnover),
                NSE_TRANSACTION_RATE
        );

        BigDecimal stt = calculate(sellTurnover, STT_RATE);

        BigDecimal stampDuty = calculate(buyTurnover, STAMP_DUTY_RATE);

        BigDecimal sebiCharges = calculate(
                entryTurnover.add(exitTurnover),
                SEBI_RATE
        );

        BigDecimal ipftCharges = calculate(
                entryTurnover.add(exitTurnover),
                IPFT_RATE
        );

        BigDecimal gstBase = brokerage
                .add(transactionCharges)
                .add(sebiCharges)
                .add(ipftCharges);

        BigDecimal gst = calculate(gstBase, GST_RATE);

        BigDecimal totalCharges = brokerage
                .add(transactionCharges)
                .add(stt)
                .add(stampDuty)
                .add(sebiCharges)
                .add(ipftCharges)
                .add(gst)
                .setScale(2, RoundingMode.HALF_UP);

        return new TradeChargeBreakdown(
                brokerage.setScale(2, RoundingMode.HALF_UP),
                transactionCharges,
                stt,
                stampDuty,
                sebiCharges,
                ipftCharges,
                gst,
                totalCharges
        );
    }

    private BigDecimal calculateBrokerage(BigDecimal turnover) {

        BigDecimal brokerage = turnover
                .multiply(BROKERAGE_RATE)
                .setScale(2, RoundingMode.HALF_UP);

        return brokerage.max(TWO).min(TWENTY);
    }

    private BigDecimal calculate(
            BigDecimal turnover,
            BigDecimal rate) {

        return turnover.multiply(rate)
                .setScale(2, RoundingMode.HALF_UP);
    }
}