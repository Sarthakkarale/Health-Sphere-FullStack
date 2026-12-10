package com.healthsphere.backend.realtime;

import java.time.Instant;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * Transaction-bound domain/notification event emitted after MySQL commit.
 */
public class RealtimeEvent {

    private final String eventType;
    private final String action;
    private final Long entityId;
    private final String status;
    private final Set<String> targetUserEmails;
    private final String userDestination;
    private final String broadcastTopic;
    private final Map<String, Object> payload;
    private final String timestamp;

    public RealtimeEvent(
            String eventType,
            String action,
            Long entityId,
            String status,
            Set<String> targetUserEmails,
            String userDestination,
            String broadcastTopic,
            Map<String, Object> payload) {
        this.eventType = eventType;
        this.action = action;
        this.entityId = entityId;
        this.status = status;
        this.targetUserEmails = targetUserEmails != null ? Collections.unmodifiableSet(new LinkedHashSet<>(targetUserEmails)) : Set.of();
        this.userDestination = userDestination;
        this.broadcastTopic = broadcastTopic;
        this.payload = payload != null ? Collections.unmodifiableMap(new LinkedHashMap<>(payload)) : Map.of();
        this.timestamp = Instant.now().toString();
    }

    public String getEventType() {
        return eventType;
    }

    public String getAction() {
        return action;
    }

    public Long getEntityId() {
        return entityId;
    }

    public String getStatus() {
        return status;
    }

    public Set<String> getTargetUserEmails() {
        return targetUserEmails;
    }

    public String getUserDestination() {
        return userDestination;
    }

    public String getBroadcastTopic() {
        return broadcastTopic;
    }

    public Map<String, Object> getPayload() {
        return payload;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public Map<String, Object> toWireMessage() {
        Map<String, Object> msg = new LinkedHashMap<>();
        msg.put("eventType", eventType);
        msg.put("action", action);
        msg.put("entityId", entityId);
        msg.put("status", status);
        msg.put("timestamp", timestamp);
        if (!payload.isEmpty()) {
            msg.putAll(payload);
        }
        return msg;
    }
}
