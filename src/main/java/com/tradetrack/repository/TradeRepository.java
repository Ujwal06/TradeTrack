package com.tradetrack.repository;

import com.tradetrack.entity.Trade;
import com.tradetrack.entity.TradeStatus;
import com.tradetrack.entity.TradeDirection;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    List<Trade> findByTradingAccountId(Long accountId);

    List<Trade> findByTradingAccountIdAndStatus(
            Long accountId,
            TradeStatus status
    );

    Optional<Trade> findByIdAndTradingAccountId(
            Long tradeId,
            Long accountId
    );

    List<Trade> findByTradingAccountIdOrderByEntryAtDesc(
            Long accountId
    );

    List<Trade> findByTradingAccountUserIdAndStatus(
            Long userId,
            TradeStatus status
    );

    List<Trade> findByTradingAccountUserIdOrderByEntryAtDesc(
            Long userId
    );

    List<Trade> findByTradingAccountUserIdAndStatusAndExitAtGreaterThanEqualAndExitAtLessThan(
            Long userId,
            TradeStatus status,
            Instant startTime,
            Instant endTime
    );

    Optional<Trade> findByIdAndTradingAccountUserId(
            Long tradeId,
            Long userId
    );

    // FILTER TRADE HISTORY
    @Query("""
        SELECT t FROM Trade t
        WHERE t.tradingAccount.user.id = :userId
        AND (:symbol IS NULL OR
             LOWER(t.stockSymbol) LIKE LOWER(CONCAT('%', :symbol, '%')))
        AND (:direction IS NULL OR t.direction = :direction)
        AND (:status IS NULL OR t.status = :status)
        AND (:startTime IS NULL OR t.entryAt >= :startTime)
        AND (:endTime IS NULL OR t.entryAt < :endTime)
        ORDER BY t.entryAt DESC
    """)
    List<Trade> findFilteredTrades(
            @Param("userId") Long userId,
            @Param("symbol") String symbol,
            @Param("direction") TradeDirection direction,
            @Param("status") TradeStatus status,
            @Param("startTime") Instant startTime,
            @Param("endTime") Instant endTime
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Trade t WHERE t.id = :tradeId")
    Optional<Trade> findByIdForUpdate(
            @Param("tradeId") Long tradeId
    );
}
