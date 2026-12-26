
package com.tradetrack.service;

import com.tradetrack.dto.*;
import com.tradetrack.entity.*;
import com.tradetrack.repository.TradeRepository;
import com.tradetrack.repository.TradingAccountRepository;
import com.tradetrack.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class TradeService {

    private final TradeRepository tradeRepository;
    private final TradingAccountRepository tradingAccountRepository;
    private final UserRepository userRepository;
    private final TradeChargeCalculator tradeChargeCalculator;

    public TradeService(
            TradeRepository tradeRepository,
            TradingAccountRepository tradingAccountRepository,
            UserRepository userRepository,
            TradeChargeCalculator tradeChargeCalculator) {

        this.tradeRepository = tradeRepository;
        this.tradingAccountRepository = tradingAccountRepository;
        this.userRepository = userRepository;
        this.tradeChargeCalculator = tradeChargeCalculator;
    }

    // ==========================================
    // OPEN TRADE
    // ==========================================

    @Transactional
    public TradeResponse openTrade(
            Long userId,
            Long accountId,
            OpenTradeRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        TradingAccount account = tradingAccountRepository.findById(accountId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trading account not found"));

        if (!account.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(
                    "Trading account does not belong to this user");
        }

        if (!account.isActive()) {
            throw new IllegalArgumentException("Trading account is inactive");
        }

        Trade trade = new Trade();

        trade.setTradingAccount(account);
        trade.setStockSymbol(request.getStockSymbol().trim().toUpperCase());
        trade.setStockName(request.getStockName().trim());
        trade.setTradingCategory(request.getTradingCategory());
        trade.setDirection(request.getDirection());
        trade.setQuantity(request.getQuantity());

        trade.setEntryPrice(
                request.getEntryPrice().setScale(4, RoundingMode.HALF_UP));

        trade.setEntryAt(Instant.now());
        trade.setStatus(TradeStatus.OPEN);
        trade.setTotalCharges(BigDecimal.ZERO);

        return convertToResponse(tradeRepository.save(trade));
    }

    // ==========================================
    // CLOSE TRADE AND UPDATE CAPITAL
    // ==========================================

    @Transactional
    public CloseTradeResponse closeTrade(
            Long userId,
            Long tradeId,
            CloseTradeRequest request) {

        // 1. Lock trade to prevent duplicate closing
        Trade trade = tradeRepository.findByIdForUpdate(tradeId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trade not found"));

        if (trade.getStatus() != TradeStatus.OPEN) {
            throw new IllegalArgumentException(
                    "This trade is already closed or cancelled");
        }

        // 2. Lock account and verify ownership
        Long accountId = trade.getTradingAccount().getId();

        TradingAccount account = tradingAccountRepository
                .findByIdAndUserIdForUpdate(accountId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Trading account not found"));

        BigDecimal entryPrice = trade.getEntryPrice();
        BigDecimal exitPrice = request.getExitPrice();
        BigDecimal quantity = BigDecimal.valueOf(trade.getQuantity());

        // 3. Calculate gross P&L
        BigDecimal difference =
                trade.getDirection() == TradeDirection.LONG
                        ? exitPrice.subtract(entryPrice)
                        : entryPrice.subtract(exitPrice);

        BigDecimal grossPnl = difference.multiply(quantity)
                .setScale(4, RoundingMode.HALF_UP);

        // 4. Calculate detailed charges
        TradeChargeBreakdown charges =
                tradeChargeCalculator.calculateCharges(
                        entryPrice,
                        exitPrice,
                        trade.getQuantity(),
                        trade.getDirection()
                );

        BigDecimal totalCharges = charges.getTotalCharges();

        // 5. Calculate net P&L
        BigDecimal netPnl = grossPnl.subtract(totalCharges)
                .setScale(4, RoundingMode.HALF_UP);

        // 6. Save exit details
        trade.setExitPrice(
                exitPrice.setScale(4, RoundingMode.HALF_UP));

        trade.setExitAt(Instant.now());

        // 7. Save P&L
        trade.setGrossPnl(grossPnl);
        trade.setTotalCharges(totalCharges);
        trade.setNetPnl(netPnl);

        // 8. Save individual charges
        trade.setBrokerage(charges.getBrokerage());
        trade.setTransactionCharges(charges.getTransactionCharges());
        trade.setStt(charges.getStt());
        trade.setStampDuty(charges.getStampDuty());
        trade.setSebiCharges(charges.getSebiCharges());
        trade.setIpftCharges(charges.getIpftCharges());
        trade.setGst(charges.getGst());

        // 9. Determine which capital balance to update
        TradingCategory category = trade.getTradingCategory();

        if (category == null) {
            throw new IllegalStateException(
                    "Trading category is missing for this trade");
        }

        BigDecimal previousCapital;
        BigDecimal updatedCapital;
        String capitalType;

        if (category == TradingCategory.INTRADAY) {

            capitalType = "INTRADAY";

            previousCapital = account.getIntradayCapital();

            updatedCapital = previousCapital.add(netPnl);

            account.setIntradayCapital(updatedCapital);

        } else {

            capitalType = "SWING";

            previousCapital = account.getSwingCapital();

            updatedCapital = previousCapital.add(netPnl);

            account.setSwingCapital(updatedCapital);
        }

        // 10. Mark trade as closed
        trade.setStatus(TradeStatus.CLOSED);

        // 11. Save both changes in the same transaction
        tradeRepository.save(trade);
        tradingAccountRepository.save(account);

        // 12. Return closing summary
        return new CloseTradeResponse(
                convertToResponse(trade),
                capitalType,
                previousCapital,
                updatedCapital
        );
    }

    // ==========================================
    // CANCEL AN OPEN TRADE
    // ==========================================

    @Transactional
    public TradeResponse cancelTrade(Long userId, Long tradeId) {

        // 1. Lock trade to prevent simultaneous close/cancel
        Trade trade = tradeRepository.findByIdForUpdate(tradeId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trade not found"));

        // 2. Verify ownership
        if (!trade.getTradingAccount().getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(
                    "You are not authorized to cancel this trade");
        }

        // 3. Only OPEN trades can be cancelled
        if (trade.getStatus() != TradeStatus.OPEN) {
            throw new IllegalArgumentException(
                    "Only open trades can be cancelled");
        }

        // 4. Mark trade as cancelled
        trade.setStatus(TradeStatus.CANCELLED);

        // 5. Save without changing capital or calculating P&L
        Trade cancelledTrade = tradeRepository.save(trade);

        return convertToResponse(cancelledTrade);
    }

    // ==========================================
    // GET OPEN TRADES
    // ==========================================

    @Transactional(readOnly = true)
    public List<TradeResponse> getOpenTrades(Long userId) {

        return tradeRepository
                .findByTradingAccountUserIdAndStatus(
                        userId, TradeStatus.OPEN)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // GET COMPLETE TRADE HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<TradeResponse> getTradeHistory(Long userId) {

        return tradeRepository
                .findByTradingAccountUserIdOrderByEntryAtDesc(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // CONVERT ENTITY TO RESPONSE
    // ==========================================

    private TradeResponse convertToResponse(Trade trade) {

        return new TradeResponse(
                trade.getId(),
                trade.getTradingAccount().getId(),
                trade.getStockSymbol(),
                trade.getStockName(),
                trade.getTradingCategory(),
                trade.getDirection(),
                trade.getStatus(),
                trade.getQuantity(),
                trade.getEntryPrice(),
                trade.getExitPrice(),
                trade.getEntryAt(),
                trade.getExitAt(),
                trade.getGrossPnl(),
                trade.getTotalCharges(),
                trade.getNetPnl(),

                // Individual charges
                trade.getBrokerage(),
                trade.getTransactionCharges(),
                trade.getStt(),
                trade.getStampDuty(),
                trade.getSebiCharges(),
                trade.getIpftCharges(),
                trade.getGst(),

                // Journal details
                trade.getEntryReason(),
                trade.getExitReason(),
                trade.getStrategy(),
                trade.getLessonsLearned(),
                trade.getMistakesMade()
        );
    }

    // ==========================================
    // OVERALL TRADING PERFORMANCE
    // ==========================================

    @Transactional(readOnly = true)
    public TradingPerformanceResponse getPerformanceSummary(Long userId) {

        List<Trade> trades =
                tradeRepository.findByTradingAccountUserIdAndStatus(
                        userId, TradeStatus.CLOSED);

        long totalTrades = trades.size();
        long winningTrades = 0;
        long losingTrades = 0;
        long breakevenTrades = 0;

        BigDecimal grossPnl = BigDecimal.ZERO;
        BigDecimal totalCharges = BigDecimal.ZERO;
        BigDecimal netPnl = BigDecimal.ZERO;

        for (Trade trade : trades) {

            BigDecimal tradeNetPnl = trade.getNetPnl() != null
                    ? trade.getNetPnl()
                    : BigDecimal.ZERO;

            BigDecimal tradeGrossPnl = trade.getGrossPnl() != null
                    ? trade.getGrossPnl()
                    : BigDecimal.ZERO;

            BigDecimal charges = trade.getTotalCharges() != null
                    ? trade.getTotalCharges()
                    : BigDecimal.ZERO;

            grossPnl = grossPnl.add(tradeGrossPnl);
            totalCharges = totalCharges.add(charges);
            netPnl = netPnl.add(tradeNetPnl);

            if (tradeNetPnl.compareTo(BigDecimal.ZERO) > 0) {
                winningTrades++;
            } else if (tradeNetPnl.compareTo(BigDecimal.ZERO) < 0) {
                losingTrades++;
            } else {
                breakevenTrades++;
            }
        }

        BigDecimal winRate = totalTrades == 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(winningTrades)
                .multiply(BigDecimal.valueOf(100))
                .divide(
                        BigDecimal.valueOf(totalTrades),
                        2,
                        RoundingMode.HALF_UP
                );

        return new TradingPerformanceResponse(
                totalTrades,
                winningTrades,
                losingTrades,
                breakevenTrades,
                winRate,
                grossPnl,
                totalCharges,
                netPnl
        );
    }

    // ==========================================
    // DAILY TRADING PERFORMANCE
    // ==========================================

    @Transactional(readOnly = true)
    public DailyPerformanceResponse getDailyPerformance(Long userId) {

        ZoneId zoneId = ZoneId.of("Asia/Kolkata");
        LocalDate today = LocalDate.now(zoneId);

        Instant startTime = today.atStartOfDay(zoneId).toInstant();
        Instant endTime = today.plusDays(1).atStartOfDay(zoneId).toInstant();

        List<Trade> trades =
                tradeRepository
                        .findByTradingAccountUserIdAndStatusAndExitAtGreaterThanEqualAndExitAtLessThan(
                                userId,
                                TradeStatus.CLOSED,
                                startTime,
                                endTime
                        );

        long totalTrades = trades.size();
        long winningTrades = 0;
        long losingTrades = 0;
        long breakevenTrades = 0;

        BigDecimal grossPnl = BigDecimal.ZERO;
        BigDecimal totalCharges = BigDecimal.ZERO;
        BigDecimal netPnl = BigDecimal.ZERO;

        for (Trade trade : trades) {

            BigDecimal tradeGrossPnl = trade.getGrossPnl() != null
                    ? trade.getGrossPnl()
                    : BigDecimal.ZERO;

            BigDecimal tradeCharges = trade.getTotalCharges() != null
                    ? trade.getTotalCharges()
                    : BigDecimal.ZERO;

            BigDecimal tradeNetPnl = trade.getNetPnl() != null
                    ? trade.getNetPnl()
                    : BigDecimal.ZERO;

            grossPnl = grossPnl.add(tradeGrossPnl);
            totalCharges = totalCharges.add(tradeCharges);
            netPnl = netPnl.add(tradeNetPnl);

            if (tradeNetPnl.compareTo(BigDecimal.ZERO) > 0) {
                winningTrades++;
            } else if (tradeNetPnl.compareTo(BigDecimal.ZERO) < 0) {
                losingTrades++;
            } else {
                breakevenTrades++;
            }
        }

        return new DailyPerformanceResponse(
                today,
                totalTrades,
                winningTrades,
                losingTrades,
                breakevenTrades,
                grossPnl,
                totalCharges,
                netPnl
        );
    }

    // ==========================================
    // UPDATE TRADE JOURNAL
    // ==========================================

    @Transactional
    public TradeResponse updateTradeJournal(
            Long tradeId,
            Long userId,
            TradeJournalRequest request) {

        Trade trade = tradeRepository
                .findByIdAndTradingAccountUserId(tradeId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trade not found"));

        trade.setEntryReason(request.getEntryReason());
        trade.setExitReason(request.getExitReason());
        trade.setStrategy(request.getStrategy());
        trade.setLessonsLearned(request.getLessonsLearned());
        trade.setMistakesMade(request.getMistakesMade());

        Trade updatedTrade = tradeRepository.save(trade);

        return convertToResponse(updatedTrade);
    }

    // ==========================================
    // FILTER TRADE HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<TradeResponse> getFilteredTrades(
            Long userId,
            String symbol,
            TradeDirection direction,
            TradeStatus status,
            LocalDate startDate,
            LocalDate endDate) {

        ZoneId zoneId = ZoneId.of("Asia/Kolkata");

        // Validate date range
        if (startDate != null && endDate != null
                && startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date");
        }

        // Convert dates into timestamps
        Instant startTime = startDate != null
                ? startDate.atStartOfDay(zoneId).toInstant()
                : null;

        // Exclusive end timestamp includes the entire end date
        Instant endTime = endDate != null
                ? endDate.plusDays(1).atStartOfDay(zoneId).toInstant()
                : null;

        // Normalize stock symbol
        if (symbol != null && symbol.isBlank()) {
            symbol = null;
        }

        return tradeRepository.findFilteredTrades(
                        userId,
                        symbol,
                        direction,
                        status,
                        startTime,
                        endTime
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
}
