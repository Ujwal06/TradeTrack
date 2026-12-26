
package com.tradetrack.dto;

import com.tradetrack.entity.TradeDirection;
import com.tradetrack.entity.TradingCategory;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class OpenTradeRequest {

    @NotBlank(message = "Stock symbol is required")
    @Size(max = 20)
    private String stockSymbol;

    @NotBlank(message = "Stock name is required")
    @Size(max = 100)
    private String stockName;

    @NotNull(message = "Trading category is required")
    private TradingCategory tradingCategory;

    @NotNull(message = "Trade direction is required")
    private TradeDirection direction;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private Integer quantity;

    @NotNull(message = "Entry price is required")
    @DecimalMin(
            value = "0.0",
            inclusive = false,
            message = "Entry price must be greater than zero"
    )
    private BigDecimal entryPrice;

    public String getStockSymbol() {
        return stockSymbol;
    }

    public void setStockSymbol(String stockSymbol) {
        this.stockSymbol = stockSymbol;
    }

    public String getStockName() {
        return stockName;
    }

    public void setStockName(String stockName) {
        this.stockName = stockName;
    }

    public TradingCategory getTradingCategory() {
        return tradingCategory;
    }

    public void setTradingCategory(TradingCategory tradingCategory) {
        this.tradingCategory = tradingCategory;
    }

    public TradeDirection getDirection() {
        return direction;
    }

    public void setDirection(TradeDirection direction) {
        this.direction = direction;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getEntryPrice() {
        return entryPrice;
    }

    public void setEntryPrice(BigDecimal entryPrice) {
        this.entryPrice = entryPrice;
    }
}
