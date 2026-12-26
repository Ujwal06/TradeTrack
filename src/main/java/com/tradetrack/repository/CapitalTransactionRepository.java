package com.tradetrack.repository;

import com.tradetrack.entity.CapitalTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CapitalTransactionRepository
        extends JpaRepository<CapitalTransaction, Long> {

    List<CapitalTransaction> findByTradingAccountIdOrderByTransactionDateDesc(
            Long tradingAccountId);
}