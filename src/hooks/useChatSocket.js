import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAT_SOCKET_URL } from '../api/api';

export function useChatSocket(token, onEvent) {
  const socketRef = useRef(null);
  const authenticatedRef = useRef(false);
  const onEventRef = useRef(onEvent);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!token) return undefined;

    let stopped = false;
    let retryTimer = null;
    let authRejected = false;

    const connect = () => {
      if (stopped) return;
      const socket = new WebSocket(CHAT_SOCKET_URL);
      socketRef.current = socket;

      socket.onopen = () => {
        if (stopped) return;
        socket.send(JSON.stringify({ type: 'auth', token }));
      };
      socket.onmessage = (event) => {
        if (stopped) return;
        let payload;
        try {
          payload = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (payload.type === 'authenticated') {
          authenticatedRef.current = true;
          setConnected(true);
        }
        if (payload.type === 'error' && payload.code === 'unauthorized') {
          authRejected = true;
          authenticatedRef.current = false;
          setConnected(false);
        }
        onEventRef.current?.(payload);
      };
      socket.onerror = () => {
        if (stopped) return;
        onEventRef.current?.({ type: 'connection-error' });
      };
      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        if (stopped) return;
        authenticatedRef.current = false;
        setConnected(false);
        if (!stopped && !authRejected) retryTimer = setTimeout(connect, 1500);
      };
    };

    connect();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      authenticatedRef.current = false;
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [token]);

  const send = useCallback((payload) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN || !authenticatedRef.current) return false;
    socket.send(JSON.stringify(payload));
    return true;
  }, []);

  return { connected, send };
}
