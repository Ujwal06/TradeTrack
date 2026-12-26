package com.tradetrack.exception;

public class DuplicateTradingAccountException
        extends RuntimeException {

    public DuplicateTradingAccountException(String message) {
        super(message);
    }
}