
package com.tradetrack.repository;

import com.tradetrack.entity.TradingAccount;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TradingAccountRepository
        extends JpaRepository<TradingAccount, Long> {

    List<TradingAccount> findByUserId(Long userId);

    List<TradingAccount> findByUserIdAndActiveTrue(Long userId);

    boolean existsByUserIdAndBrokerNameAndAccountName(
            Long userId,
            String brokerName,
            String accountName
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a FROM TradingAccount a
        WHERE a.id = :accountId
        AND a.user.id = :userId
    """)
    Optional<TradingAccount> findByIdAndUserIdForUpdate(
            @Param("accountId") Long accountId,
            @Param("userId") Long userId
    );
}
