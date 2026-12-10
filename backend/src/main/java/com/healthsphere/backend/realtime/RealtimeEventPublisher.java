package com.healthsphere.backend.realtime;

import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.NotificationEntity;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * Publishes domain events bound to the active database transaction.
 * Listeners dispatch STOMP frames only after the MySQL transaction commits.
 */
@Component
public class RealtimeEventPublisher {

    private final ApplicationEventPublisher eventPublisher;

    public RealtimeEventPublisher(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    public void publishUserEvent(
            Collection<String> targetUserEmails,
            String eventType,
            String action,
            Long entityId,
            String status,
            Map<String, Object> extra) {
        Set<String> cleaned = cleanEmails(targetUserEmails);
        if (cleaned.isEmpty()) {
            return;
        }
        eventPublisher.publishEvent(new RealtimeEvent(
                eventType,
                action,
                entityId,
                status,
                cleaned,
                "/queue/events",
                null,
                extra
        ));
    }

    public void publishNotification(String targetEmail, NotificationEntity notification) {
        if (targetEmail == null || targetEmail.isBlank() || notification == null) {
            return;
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("notificationId", notification.getId());
        payload.put("title", notification.getTitle());
        payload.put("description", notification.getDescription());
        payload.put("notificationType", notification.getType());
        payload.put("isRead", Boolean.TRUE.equals(notification.getIsRead()));
        if (notification.getCreatedAt() != null) {
            payload.put("createdAt", notification.getCreatedAt().toString());
        }
        eventPublisher.publishEvent(new RealtimeEvent(
                "NOTIFICATION_CREATED",
                "CREATED",
                notification.getId(),
                Boolean.TRUE.equals(notification.getIsRead()) ? "READ" : "UNREAD",
                Set.of(targetEmail),
                "/queue/notifications",
                null,
                payload
        ));
    }

    public void publishBedUpdate(HospitalProfileEntity hospital, Long bedId, String bedStatus, String hospitalUserEmail) {
        if (hospital == null) {
            return;
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("hospitalId", hospital.getId());
        payload.put("hospitalName", hospital.getHospitalName());
        payload.put("totalBeds", hospital.getTotalBeds());
        payload.put("availableBeds", hospital.getAvailableBeds());
        payload.put("icuBeds", hospital.getIcuBeds());
        if (bedId != null) {
            payload.put("bedId", bedId);
        }

        Set<String> targets = hospitalUserEmail != null && !hospitalUserEmail.isBlank()
                ? Set.of(hospitalUserEmail)
                : Set.of();

        eventPublisher.publishEvent(new RealtimeEvent(
                "BED_UPDATED",
                "BED_STATUS_CHANGED",
                bedId != null ? bedId : hospital.getId(),
                bedStatus,
                targets,
                "/queue/events",
                "/topic/beds",
                payload
        ));
    }

    private Set<String> cleanEmails(Collection<String> emails) {
        Set<String> result = new LinkedHashSet<>();
        if (emails == null) return result;
        for (String email : emails) {
            if (email != null && !email.isBlank()) {
                result.add(email.trim());
            }
        }
        return result;
    }
}
