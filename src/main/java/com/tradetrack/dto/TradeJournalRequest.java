
package com.tradetrack.dto;

import jakarta.validation.constraints.Size;

public class TradeJournalRequest {

    @Size(max = 1000)
    private String entryReason;

    @Size(max = 1000)
    private String exitReason;

    @Size(max = 500)
    private String strategy;

    @Size(max = 2000)
    private String lessonsLearned;

    @Size(max = 2000)
    private String mistakesMade;

    public String getEntryReason() {
        return entryReason;
    }

    public void setEntryReason(String entryReason) {
        this.entryReason = entryReason;
    }

    public String getExitReason() {
        return exitReason;
    }

    public void setExitReason(String exitReason) {
        this.exitReason = exitReason;
    }

    public String getStrategy() {
        return strategy;
    }

    public void setStrategy(String strategy) {
        this.strategy = strategy;
    }

    public String getLessonsLearned() {
        return lessonsLearned;
    }

    public void setLessonsLearned(String lessonsLearned) {
        this.lessonsLearned = lessonsLearned;
    }

    public String getMistakesMade() {
        return mistakesMade;
    }

    public void setMistakesMade(String mistakesMade) {
        this.mistakesMade = mistakesMade;
    }
}
