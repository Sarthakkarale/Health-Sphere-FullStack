package com.healthsphere.backend.dto.tourism;

public class HospitalTourismAnalyticsDto {
    private long totalRequests;
    private long pendingRequests;
    private long underReviewRequests;
    private long acceptedRequests;
    private long rejectedRequests;
    private long awaitingInfoRequests;
    private long inProgressRequests;
    private long completedRequests;

    public long getTotalRequests() { return totalRequests; }
    public void setTotalRequests(long totalRequests) { this.totalRequests = totalRequests; }

    public long getPendingRequests() { return pendingRequests; }
    public void setPendingRequests(long pendingRequests) { this.pendingRequests = pendingRequests; }

    public long getUnderReviewRequests() { return underReviewRequests; }
    public void setUnderReviewRequests(long underReviewRequests) { this.underReviewRequests = underReviewRequests; }

    public long getAcceptedRequests() { return acceptedRequests; }
    public void setAcceptedRequests(long acceptedRequests) { this.acceptedRequests = acceptedRequests; }

    public long getRejectedRequests() { return rejectedRequests; }
    public void setRejectedRequests(long rejectedRequests) { this.rejectedRequests = rejectedRequests; }

    public long getAwaitingInfoRequests() { return awaitingInfoRequests; }
    public void setAwaitingInfoRequests(long awaitingInfoRequests) { this.awaitingInfoRequests = awaitingInfoRequests; }

    public long getInProgressRequests() { return inProgressRequests; }
    public void setInProgressRequests(long inProgressRequests) { this.inProgressRequests = inProgressRequests; }

    public long getCompletedRequests() { return completedRequests; }
    public void setCompletedRequests(long completedRequests) { this.completedRequests = completedRequests; }
}

