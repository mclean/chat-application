import { WebSocketServer, WebSocket } from "ws";
import Redis from "ioredis";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const PORT = parseInt(process.env.WS_PORT ?? "3001", 10);
const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";
const CHANNEL_PREFIX = "chat:";

// ---------------------------------------------------------------------------
// Redis pub/sub clients
// ---------------------------------------------------------------------------

const publisher = new Redis(REDIS_URL);
const subscriber = new Redis(REDIS_URL);

publisher.on("error", (err) => console.error("Redis publisher error:", err.message));
subscriber.on("error", (err) => console.error("Redis subscriber error:", err.message));

// ---------------------------------------------------------------------------
// Connection tracking
// ---------------------------------------------------------------------------

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  conversations: Set<string>;
  lastPing: number;
}

const clients = new Map<string, ConnectedClient>();

// ---------------------------------------------------------------------------
// WebSocket server
// ---------------------------------------------------------------------------

const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server listening on ws://localhost:${PORT}`);

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    ws.close(4001, "Missing userId");
    return;
  }

  console.log(`Client connected: ${userId}`);

  const client: ConnectedClient = {
    ws,
    userId,
    conversations: new Set(),
    lastPing: Date.now(),
  };

  clients.set(userId, client);

  // Broadcast presence
  broadcastPresence(userId, true);

  // -----------------------------------------------------------------------
  // Message handling
  // -----------------------------------------------------------------------

  ws.on("message", async (raw) => {
    try {
      const data = JSON.parse(raw.toString());

      switch (data.type) {
        case "auth": {
          // Auth acknowledged — in production, verify JWT here.
          ws.send(
            JSON.stringify({
              type: "auth",
              payload: { status: "authenticated", userId },
              timestamp: Date.now(),
            })
          );
          break;
        }

        case "ping": {
          client.lastPing = Date.now();
          ws.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
          break;
        }

        case "message": {
          const message = data.payload;
          const conversationId = message.conversationId;

          if (!conversationId) break;

          // Track conversation membership
          client.conversations.add(conversationId);

          // Store message in Redis (list per conversation)
          await publisher.lpush(
            `${CHANNEL_PREFIX}messages:${conversationId}`,
            JSON.stringify(message)
          );

          // Trim to last 500 messages per conversation
          await publisher.ltrim(
            `${CHANNEL_PREFIX}messages:${conversationId}`,
            0,
            499
          );

          // Publish to the conversation channel for fan-out
          await publisher.publish(
            `${CHANNEL_PREFIX}${conversationId}`,
            JSON.stringify({
              type: "message",
              payload: message,
              timestamp: Date.now(),
            })
          );

          // Send acknowledgment to the sender
          ws.send(
            JSON.stringify({
              type: "message_ack",
              payload: {
                messageId: message.id,
                conversationId,
                status: "delivered",
              },
              timestamp: Date.now(),
            })
          );

          break;
        }

        case "typing": {
          const { conversationId, isTyping } = data.payload;
          if (!conversationId) break;

          // Broadcast typing indicator to other participants
          await publisher.publish(
            `${CHANNEL_PREFIX}${conversationId}`,
            JSON.stringify({
              type: "typing",
              payload: {
                conversationId,
                userId,
                username: data.payload.username ?? userId,
                isTyping,
              },
              timestamp: Date.now(),
            })
          );
          break;
        }

        case "read_receipt": {
          const { conversationId, messageId } = data.payload;
          if (!conversationId || !messageId) break;

          await publisher.publish(
            `${CHANNEL_PREFIX}${conversationId}`,
            JSON.stringify({
              type: "read_receipt",
              payload: { conversationId, messageId, readBy: userId },
              timestamp: Date.now(),
            })
          );
          break;
        }

        default:
          console.warn(`Unknown message type: ${data.type}`);
      }
    } catch (err) {
      console.error("Error processing message:", err);
      ws.send(
        JSON.stringify({
          type: "error",
          payload: { message: "Invalid message format" },
          timestamp: Date.now(),
        })
      );
    }
  });

  // -----------------------------------------------------------------------
  // Disconnect
  // -----------------------------------------------------------------------

  ws.on("close", () => {
    console.log(`Client disconnected: ${userId}`);
    clients.delete(userId);
    broadcastPresence(userId, false);
  });

  ws.on("error", (err) => {
    console.error(`WebSocket error for ${userId}:`, err.message);
  });
});

// ---------------------------------------------------------------------------
// Redis subscription — fan messages out to local clients
// ---------------------------------------------------------------------------

subscriber.on("message", (channel, raw) => {
  if (!channel.startsWith(CHANNEL_PREFIX)) return;

  try {
    const data = JSON.parse(raw);
    const conversationId = channel.replace(CHANNEL_PREFIX, "");

    // Deliver to all locally connected clients in this conversation
    for (const client of clients.values()) {
      if (
        client.conversations.has(conversationId) &&
        client.ws.readyState === WebSocket.OPEN
      ) {
        // Don't echo messages back to the sender
        if (data.type === "message" && data.payload?.senderId === client.userId) {
          continue;
        }
        client.ws.send(raw);
      }
    }
  } catch (err) {
    console.error("Error processing Redis message:", err);
  }
});

// Subscribe to conversation channels dynamically
// In production, manage subscriptions based on user's conversation list.
subscriber.psubscribe(`${CHANNEL_PREFIX}*`);

// ---------------------------------------------------------------------------
// Presence broadcasting
// ---------------------------------------------------------------------------

function broadcastPresence(userId: string, online: boolean) {
  const presenceMsg = JSON.stringify({
    type: "presence",
    payload: { userId, online, lastSeen: Date.now() },
    timestamp: Date.now(),
  });

  for (const client of clients.values()) {
    if (client.userId !== userId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(presenceMsg);
    }
  }
}

// ---------------------------------------------------------------------------
// Stale connection cleanup
// ---------------------------------------------------------------------------

const STALE_TIMEOUT = 60000; // 60 seconds without a ping

setInterval(() => {
  const now = Date.now();
  for (const [userId, client] of clients.entries()) {
    if (now - client.lastPing > STALE_TIMEOUT) {
      console.log(`Cleaning up stale connection: ${userId}`);
      client.ws.terminate();
      clients.delete(userId);
      broadcastPresence(userId, false);
    }
  }
}, 30000);

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------

process.on("SIGINT", async () => {
  console.log("\nShutting down WebSocket server...");

  for (const client of clients.values()) {
    client.ws.close(1001, "Server shutting down");
  }

  wss.close();
  await publisher.quit();
  await subscriber.quit();

  process.exit(0);
});
