package com.tradetrack.controller;

import com.tradetrack.dto.CreateTradingAccountRequest;
import com.tradetrack.dto.TradingAccountResponse;
import com.tradetrack.entity.TradingAccount;
import com.tradetrack.service.TradingAccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
@RestController
@RequestMapping("/api/trading-accounts")
public class TradingAccountController {

    private final TradingAccountService tradingAccountService;

    public TradingAccountController(
            TradingAccountService tradingAccountService) {
        this.tradingAccountService = tradingAccountService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TradingAccountResponse createAccount(
            @RequestAttribute("authenticatedUserId") Long userId,
            @Valid @RequestBody CreateTradingAccountRequest request) {

        TradingAccount account =
                tradingAccountService.createAccount(userId, request);

        return new TradingAccountResponse(
                account.getId(),
                account.getBrokerName(),
                account.getAccountName(),
                account.getIntradayCapital(),
                account.getSwingCapital(),
                account.isActive(),
                account.getCreatedAt()
        );
    }

    @GetMapping
    public List<TradingAccountResponse> getMyAccounts(
            @RequestAttribute("authenticatedUserId") Long userId) {

        return tradingAccountService.getMyAccounts(userId);
    }
}