package com.healthsphere.backend.realtime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.Map;

/**
 * Dispatches STOMP messages strictly after the enclosing database transaction commits.
 * Rolled-back transactions never emit WebSocket notifications or state updates.
 */
@Component
public class RealtimeEventDispatcher {

    private final SimpMessagingTemplate messagingTemplate;

    public RealtimeEventDispatcher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRealtimeEvent(RealtimeEvent event) {
        Map<String, Object> wire = event.toWireMessage();

        if (event.getUserDestination() != null) {
            for (String email : event.getTargetUserEmails()) {
                messagingTemplate.convertAndSendToUser(email, event.getUserDestination(), wire);
            }
        }

        if (event.getBroadcastTopic() != null) {
            messagingTemplate.convertAndSend(event.getBroadcastTopic(), wire);
        }
    }
}
