import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { useAuth } from './AuthContext';

const RealtimeContext = createContext({
  connected: false,
  reconnecting: false,
  lastEvent: null,
  subscribe: () => () => {},
});

function buildBrokerUrl() {
  if (typeof window === 'undefined') {
    return 'ws://localhost:8080/ws';
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export function RealtimeProvider({ children }) {
  const { user, token } = useAuth();
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);

  const listenersRef = useRef(new Set());
  const clientRef = useRef(null);
  const hasConnectedOnceRef = useRef(false);

  const dispatchEvent = useCallback((evt) => {
    if (!evt || !evt.eventType) return;
    setLastEvent(evt);
    listenersRef.current.forEach((entry) => {
      if (!entry.types || entry.types.includes('*') || entry.types.includes(evt.eventType)) {
        try {
          entry.callback(evt);
        } catch (err) {
          console.error('Realtime subscriber callback error:', err);
        }
      }
    });
  }, []);

  const subscribe = useCallback((eventTypes, callback) => {
    const types = Array.isArray(eventTypes) ? eventTypes : [eventTypes];
    const entry = { types, callback };
    listenersRef.current.add(entry);
    return () => {
      listenersRef.current.delete(entry);
    };
  }, []);

  useEffect(() => {
    const activeToken = token || (typeof localStorage !== 'undefined' ? localStorage.getItem('hs_token') : null);
    if (!user || !activeToken) {
      hasConnectedOnceRef.current = false;
      setConnected(false);
      setReconnecting(false);
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      return undefined;
    }

    const client = new Client({
      brokerURL: buildBrokerUrl(),
      connectHeaders: {
        Authorization: `Bearer ${activeToken}`,
      },
      reconnectDelay: 2500,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        const isReconnect = hasConnectedOnceRef.current;
        hasConnectedOnceRef.current = true;
        setConnected(true);
        setReconnecting(false);

        const handleMessage = (frame) => {
          try {
            const parsed = JSON.parse(frame.body);
            dispatchEvent(parsed);
          } catch (err) {
            console.warn('Invalid STOMP payload ignored:', err);
          }
        };

        client.subscribe('/user/queue/events', handleMessage);
        client.subscribe('/user/queue/notifications', handleMessage);
        client.subscribe('/topic/beds', handleMessage);

        if (isReconnect) {
          // Recover any updates missed while offline by triggering REST API refreshes
          dispatchEvent({
            eventType: 'RECONNECTED',
            action: 'SYNC',
            timestamp: new Date().toISOString(),
          });
        }
      },
      onWebSocketClose: () => {
        setConnected(false);
        if (hasConnectedOnceRef.current) {
          setReconnecting(true);
        }
      },
      onStompError: (frame) => {
        setConnected(false);
        console.warn('STOMP broker error:', frame?.headers?.message || frame);
      },
      onWebSocketError: () => {
        setConnected(false);
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
      setConnected(false);
      setReconnecting(false);
    };
  }, [user?.email, token, dispatchEvent]);

  return (
    <RealtimeContext.Provider value={{ connected, reconnecting, lastEvent, subscribe }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}

/**
 * Subscribe a component's REST reload handler to specific backend real-time events
 * plus automatic recovery on WebSocket reconnection.
 */
export function useRealtimeRefresh(eventTypes, refreshFn, enabled = true) {
  const { subscribe } = useRealtime();
  const refreshRef = useRef(refreshFn);

  useEffect(() => {
    refreshRef.current = refreshFn;
  }, [refreshFn]);

  useEffect(() => {
    if (!enabled) return undefined;
    const types = Array.isArray(eventTypes) ? [...eventTypes, 'RECONNECTED'] : [eventTypes, 'RECONNECTED'];
    return subscribe(types, (evt) => {
      refreshRef.current?.(evt);
    });
  }, [enabled, subscribe, JSON.stringify(eventTypes)]);
}
