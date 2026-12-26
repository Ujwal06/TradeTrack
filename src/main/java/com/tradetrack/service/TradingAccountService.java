
package com.tradetrack.service;

import com.tradetrack.dto.CreateTradingAccountRequest;
import com.tradetrack.dto.TradingAccountResponse;
import com.tradetrack.entity.CapitalTransaction;
import com.tradetrack.entity.CapitalTransactionType;
import com.tradetrack.entity.TradingAccount;
import com.tradetrack.entity.TradingMode;
import com.tradetrack.entity.User;
import com.tradetrack.exception.DuplicateTradingAccountException;
import com.tradetrack.repository.CapitalTransactionRepository;
import com.tradetrack.repository.TradingAccountRepository;
import com.tradetrack.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class TradingAccountService {

    private final TradingAccountRepository tradingAccountRepository;
    private final CapitalTransactionRepository capitalTransactionRepository;
    private final UserRepository userRepository;

    public TradingAccountService(
            TradingAccountRepository tradingAccountRepository,
            CapitalTransactionRepository capitalTransactionRepository,
            UserRepository userRepository) {

        this.tradingAccountRepository = tradingAccountRepository;
        this.capitalTransactionRepository = capitalTransactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TradingAccount createAccount(
            Long userId,
            CreateTradingAccountRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        String brokerName = request.getBrokerName().trim();
        String accountName = request.getAccountName().trim();

        if (tradingAccountRepository
                .existsByUserIdAndBrokerNameAndAccountName(
                        userId, brokerName, accountName)) {

            throw new DuplicateTradingAccountException(
                    "This trading account already exists");
        }

        TradingAccount account = new TradingAccount();
        account.setUser(user);
        account.setBrokerName(brokerName);
        account.setAccountName(accountName);
        account.setIntradayCapital(request.getIntradayCapital());
        account.setSwingCapital(request.getSwingCapital());

        TradingAccount savedAccount =
                tradingAccountRepository.save(account);

        if (request.getIntradayCapital()
                .compareTo(BigDecimal.ZERO) > 0) {

            saveInitialCapital(
                    savedAccount,
                    TradingMode.INTRADAY,
                    request.getIntradayCapital()
            );
        }

        if (request.getSwingCapital()
                .compareTo(BigDecimal.ZERO) > 0) {

            saveInitialCapital(
                    savedAccount,
                    TradingMode.SWING,
                    request.getSwingCapital()
            );
        }

        return savedAccount;
    }

    private void saveInitialCapital(
            TradingAccount account,
            TradingMode mode,
            BigDecimal amount) {

        CapitalTransaction transaction = new CapitalTransaction();

        transaction.setTradingAccount(account);
        transaction.setTransactionType(
                CapitalTransactionType.INITIAL_CAPITAL);
        transaction.setTradingMode(mode);
        transaction.setAmount(amount);
        transaction.setTransactionDate(LocalDate.now());
        transaction.setNotes("Initial capital allocation");

        capitalTransactionRepository.save(transaction);
    }

    @Transactional
    public List<TradingAccountResponse> getMyAccounts(Long userId) {

        List<TradingAccount> accounts =
                tradingAccountRepository.findByUserIdAndActiveTrue(userId);

        // Automatically create an internal TradeTrack account
        // if the user does not have an active account.
        if (accounts.isEmpty()) {

            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("User not found"));

            if (!user.isActive()) {
                throw new IllegalArgumentException(
                        "User account is inactive");
            }

            TradingAccount defaultAccount = new TradingAccount();

            defaultAccount.setUser(user);
            defaultAccount.setBrokerName("TradeTrack");
            defaultAccount.setAccountName("Primary Portfolio");
            defaultAccount.setIntradayCapital(BigDecimal.ZERO);
            defaultAccount.setSwingCapital(BigDecimal.ZERO);
            defaultAccount.setActive(true);

            TradingAccount savedAccount =
                    tradingAccountRepository.save(defaultAccount);

            accounts = List.of(savedAccount);
        }

        return accounts.stream()
                .map(this::toResponse)
                .toList();
    }

    private TradingAccountResponse toResponse(
            TradingAccount account) {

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
}
