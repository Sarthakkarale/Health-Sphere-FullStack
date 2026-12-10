package com.healthsphere.backend.realtime;

import com.healthsphere.backend.security.CustomUserDetailsService;
import com.healthsphere.backend.security.JwtTokenProvider;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.List;
import java.util.Set;

/**
 * Authenticates STOMP CONNECT frames using JWT and enforces user/role subscription authorization.
 */
@Component
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {

    private static final Set<String> USER_PRIVATE_DESTINATIONS = Set.of(
            "/user/queue/events",
            "/user/queue/notifications"
    );

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService userDetailsService;

    public WebSocketAuthChannelInterceptor(
            JwtTokenProvider jwtTokenProvider,
            CustomUserDetailsService userDetailsService) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.userDetailsService = userDetailsService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            String rawAuth = firstNativeHeader(accessor, "Authorization", "authorization", "token");
            String token = extractBearerToken(rawAuth);
            if (!StringUtils.hasText(token) || !jwtTokenProvider.validateToken(token)) {
                throw new AccessDeniedException("Authentication required or JWT expired for WebSocket connection.");
            }
            String username = jwtTokenProvider.getUsernameFromJwt(token);
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities());
            accessor.setUser(auth);
        } else if (StompCommand.SUBSCRIBE.equals(command)) {
            Principal user = accessor.getUser();
            if (user == null) {
                throw new AccessDeniedException("Unauthenticated STOMP subscription rejected.");
            }
            String destination = accessor.getDestination();
            authorizeSubscription(destination, user);
        } else if (StompCommand.SEND.equals(command)) {
            // Mutations must go through authenticated REST endpoints so MySQL remains authoritative
            throw new AccessDeniedException("Direct STOMP message publishing from clients is disabled.");
        }

        return message;
    }

    private void authorizeSubscription(String destination, Principal user) {
        if (!StringUtils.hasText(destination)) {
            throw new AccessDeniedException("Missing STOMP subscription destination.");
        }
        if (USER_PRIVATE_DESTINATIONS.contains(destination)) {
            return;
        }
        if ("/topic/beds".equals(destination)) {
            // Aggregate non-PII hospital bed counts only
            return;
        }
        if ("/topic/admin".equals(destination)) {
            boolean isAdmin = (user instanceof Authentication auth) && auth.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch("ROLE_ADMIN"::equalsIgnoreCase);
            if (isAdmin) {
                return;
            }
        }
        throw new AccessDeniedException("Access denied for STOMP destination: " + destination);
    }

    private String firstNativeHeader(StompHeaderAccessor accessor, String... names) {
        for (String name : names) {
            List<String> values = accessor.getNativeHeader(name);
            if (values != null && !values.isEmpty() && StringUtils.hasText(values.get(0))) {
                return values.get(0);
            }
        }
        return null;
    }

    private String extractBearerToken(String header) {
        if (!StringUtils.hasText(header)) {
            return null;
        }
        String trimmed = header.trim();
        if (trimmed.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return trimmed.substring(7).trim();
        }
        return trimmed;
    }
}
