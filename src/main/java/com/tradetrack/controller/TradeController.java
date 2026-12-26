package com.tradetrack.controller;

import com.tradetrack.dto.*;
import com.tradetrack.service.TradeService;
import com.tradetrack.entity.TradeDirection;
import com.tradetrack.entity.TradeStatus;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/trades")
public class TradeController {

    private final TradeService tradeService;

    public TradeController(TradeService tradeService) {
        this.tradeService = tradeService;
    }

    // ==========================================
    // OPEN A NEW TRADE
    // ==========================================

    @PostMapping("/accounts/{accountId}/open")
    @ResponseStatus(HttpStatus.CREATED)
    public TradeResponse openTrade(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long accountId,
            @Valid @RequestBody OpenTradeRequest request) {

        return tradeService.openTrade(userId, accountId, request);
    }

    // ==========================================
    // CLOSE AN OPEN TRADE
    // ==========================================

    @PostMapping("/{tradeId}/close")
    public CloseTradeResponse closeTrade(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long tradeId,
            @Valid @RequestBody CloseTradeRequest request) {

        return tradeService.closeTrade(userId, tradeId, request);
    }

    // ==========================================
    // CANCEL AN OPEN TRADE
    // ==========================================

    @PutMapping("/{tradeId}/cancel")
    public TradeResponse cancelTrade(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long tradeId) {

        return tradeService.cancelTrade(userId, tradeId);
    }

    // ==========================================
    // GET ALL OPEN TRADES
    // ==========================================

    @GetMapping("/open")
    public List<TradeResponse> getOpenTrades(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return tradeService.getOpenTrades(userId);
    }

    // ==========================================
    // GET COMPLETE TRADE HISTORY
    // ==========================================

    @GetMapping
    public List<TradeResponse> getTradeHistory(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return tradeService.getTradeHistory(userId);
    }

    // ==========================================
    // GET PERFORMANCE SUMMARY
    // ==========================================

    @GetMapping("/performance")
    public TradingPerformanceResponse getPerformanceSummary(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return tradeService.getPerformanceSummary(userId);
    }

    // ==========================================
    // GET DAILY PERFORMANCE
    // ==========================================

    @GetMapping("/performance/daily")
    public DailyPerformanceResponse getDailyPerformance(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return tradeService.getDailyPerformance(userId);
    }

    // ==========================================
    // UPDATE TRADE JOURNAL
    // ==========================================

    @PutMapping("/{tradeId}/journal")
    public TradeResponse updateTradeJournal(
            @RequestAttribute("authenticatedUserId") Long userId,
            @PathVariable Long tradeId,
            @Valid @RequestBody TradeJournalRequest request) {

        return tradeService.updateTradeJournal(
                tradeId,
                userId,
                request
        );
    }

    // ==========================================
    // FILTER TRADE HISTORY
    // ==========================================

    @GetMapping("/filter")
    public List<TradeResponse> getFilteredTrades(
            @RequestAttribute("authenticatedUserId") Long userId,

            @RequestParam(required = false)
            String symbol,

            @RequestParam(required = false)
            TradeDirection direction,

            @RequestParam(required = false)
            TradeStatus status,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return tradeService.getFilteredTrades(
                userId,
                symbol,
                direction,
                status,
                startDate,
                endDate
        );
    }
}