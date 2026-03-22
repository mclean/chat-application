"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { WSMessage } from "@/types/message";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:3001";
const RECONNECT_BASE_DELAY = 1000;
const RECONNECT_MAX_DELAY = 30000;
const HEARTBEAT_INTERVAL = 25000;

export function useWebSocket(
  userId: string | null,
  onMessage: (message: WSMessage) => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
  const heartbeatTimer = useRef<ReturnType<typeof setInterval>>();
  const onMessageRef = useRef(onMessage);
  const [isConnected, setIsConnected] = useState(false);

  // Keep the callback ref current without triggering reconnects
  onMessageRef.current = onMessage;

  const clearTimers = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = undefined;
    }
    if (heartbeatTimer.current) {
      clearInterval(heartbeatTimer.current);
      heartbeatTimer.current = undefined;
    }
  }, []);

  const connect = useCallback(() => {
    if (!userId) return;

    // Prevent duplicate connections
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.CONNECTING ||
        wsRef.current.readyState === WebSocket.OPEN)
    ) {
      return;
    }

    try {
      const ws = new WebSocket(`${WS_URL}?userId=${encodeURIComponent(userId)}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;

        // Send auth message
        ws.send(
          JSON.stringify({
            type: "auth",
            payload: { userId },
            timestamp: Date.now(),
          })
        );

        // Start heartbeat to keep the connection alive
        heartbeatTimer.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "ping", timestamp: Date.now() }));
          }
        }, HEARTBEAT_INTERVAL);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as WSMessage;
          // Skip pong responses
          if ((data.type as string) === "pong") return;
          onMessageRef.current(data);
        } catch {
          console.error("Failed to parse WebSocket message");
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        clearTimers();

        // Reconnect with exponential backoff unless deliberately closed
        if (event.code !== 1000) {
          const delay = Math.min(
            RECONNECT_BASE_DELAY * Math.pow(2, reconnectAttempts.current),
            RECONNECT_MAX_DELAY
          );
          reconnectAttempts.current++;

          console.log(
            `WebSocket closed. Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`
          );

          reconnectTimer.current = setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        console.error("WebSocket error");
        ws.close();
      };
    } catch (err) {
      console.error("Failed to create WebSocket connection:", err);
    }
  }, [userId, clearTimers]);

  useEffect(() => {
    connect();

    return () => {
      clearTimers();
      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounted");
        wsRef.current = null;
      }
    };
  }, [connect, clearTimers]);

  const sendMessage = useCallback((message: WSMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn("WebSocket is not connected. Message not sent.");
    }
  }, []);

  const disconnect = useCallback(() => {
    clearTimers();
    if (wsRef.current) {
      wsRef.current.close(1000, "User disconnected");
      wsRef.current = null;
    }
  }, [clearTimers]);

  return { sendMessage, isConnected, disconnect };
}
