
package com.tradetrack.service;

import com.tradetrack.dto.CapitalTransactionRequest;
import com.tradetrack.dto.CapitalTransactionResponse;
import com.tradetrack.entity.CapitalTransaction;
import com.tradetrack.entity.CapitalTransactionType;
import com.tradetrack.entity.TradingAccount;
import com.tradetrack.entity.TradingMode;
import com.tradetrack.entity.User;
import com.tradetrack.repository.CapitalTransactionRepository;
import com.tradetrack.repository.TradingAccountRepository;
import com.tradetrack.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CapitalTransactionService {

    private final CapitalTransactionRepository capitalTransactionRepository;
    private final TradingAccountRepository tradingAccountRepository;
    private final UserRepository userRepository;

    public CapitalTransactionService(
            CapitalTransactionRepository capitalTransactionRepository,
            TradingAccountRepository tradingAccountRepository,
            UserRepository userRepository) {

        this.capitalTransactionRepository = capitalTransactionRepository;
        this.tradingAccountRepository = tradingAccountRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CapitalTransaction createTransaction(
            Long userId,
            Long accountId,
            CapitalTransactionRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        TradingAccount account = tradingAccountRepository.findById(accountId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trading account not found"));

        validateAccountOwnership(account, userId);

        if (!account.isActive()) {
            throw new IllegalArgumentException("Trading account is inactive");
        }

        CapitalTransactionType type = request.getTransactionType();
        TradingMode mode = request.getTradingMode();
        BigDecimal amount = request.getAmount();

        if (type == CapitalTransactionType.INITIAL_CAPITAL) {
            throw new IllegalArgumentException(
                    "Initial capital is set when creating a trading account. "
                            + "Use DEPOSIT or WITHDRAWAL for subsequent changes.");
        }

        BigDecimal currentCapital = mode == TradingMode.INTRADAY
                ? account.getIntradayCapital()
                : account.getSwingCapital();

        BigDecimal updatedCapital;

        if (type == CapitalTransactionType.DEPOSIT) {
            updatedCapital = currentCapital.add(amount);

        } else if (type == CapitalTransactionType.WITHDRAWAL) {

            if (currentCapital.compareTo(amount) < 0) {
                throw new IllegalArgumentException(
                        "Insufficient capital for withdrawal");
            }

            updatedCapital = currentCapital.subtract(amount);

        } else {
            throw new IllegalArgumentException(
                    "Unsupported capital transaction type");
        }

        if (mode == TradingMode.INTRADAY) {
            account.setIntradayCapital(updatedCapital);
        } else {
            account.setSwingCapital(updatedCapital);
        }

        CapitalTransaction transaction = new CapitalTransaction();
        transaction.setTradingAccount(account);
        transaction.setTransactionType(type);
        transaction.setTradingMode(mode);
        transaction.setAmount(amount);
        transaction.setTransactionDate(request.getTransactionDate());
        transaction.setNotes(request.getNotes());

        tradingAccountRepository.save(account);

        return capitalTransactionRepository.save(transaction);
    }

    @Transactional(readOnly = true)
    public List<CapitalTransactionResponse> getTransactionHistory(
            Long userId,
            Long accountId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        TradingAccount account = tradingAccountRepository.findById(accountId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Trading account not found"));

        validateAccountOwnership(account, userId);

        return capitalTransactionRepository
                .findByTradingAccountIdOrderByTransactionDateDesc(accountId)
                .stream()
                .map(transaction -> new CapitalTransactionResponse(
                        transaction.getId(),
                        transaction.getTradingAccount().getId(),
                        transaction.getTransactionType(),
                        transaction.getTradingMode(),
                        transaction.getAmount(),
                        transaction.getTransactionDate(),
                        transaction.getNotes(),
                        transaction.getCreatedAt()
                ))
                .toList();
    }

    private void validateAccountOwnership(
            TradingAccount account,
            Long userId) {

        if (!account.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(
                    "Trading account does not belong to this user");
        }
    }
}
