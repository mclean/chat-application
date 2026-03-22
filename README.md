# Secure Chat Application

A real-time encrypted chat application built with Next.js, WebSocket, and Redis. Designed for privacy-first communication with end-to-end encryption, group messaging, and file sharing.

## Features

- **End-to-End Encryption** — Messages are encrypted using the Web Crypto API (ECDH key exchange + AES-GCM). Only participants can read message content.
- **Real-Time Messaging** — WebSocket-based message delivery with Redis pub/sub for horizontal scaling across multiple server instances.
- **Group Conversations** — Create group chats with multiple participants, manage members, and set group names/avatars.
- **File Sharing** — Attach and send files within conversations. Files are encrypted before upload.
- **Read Receipts** — See when your messages have been delivered and read by recipients.
- **Typing Indicators** — Real-time typing status for active conversations.
- **Dark Theme** — Signal/Telegram-inspired dark UI optimized for comfortable extended use.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Real-Time**: WebSocket (`ws`) server with Redis pub/sub
- **Encryption**: Web Crypto API (ECDH + AES-256-GCM)
- **State**: Redis for message routing, session management, and presence
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 20.9+
- Redis server running locally or remotely

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd chat-application

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start Redis (if not already running)
redis-server

# Start the WebSocket server (separate terminal)
npm run ws

# Start the Next.js dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Architecture

```
Client A ──WebSocket──┐
                       ├── WS Server ──Redis Pub/Sub── WS Server
Client B ──WebSocket──┘                                    │
                                                      Client C
```

Messages flow through WebSocket connections to the server, which publishes them via Redis pub/sub. This allows the application to scale horizontally — multiple WS server instances can coordinate through Redis.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with dark theme
│   ├── page.tsx            # Landing / authentication page
│   ├── globals.css         # Tailwind + custom theme
│   └── chat/
│       ├── page.tsx        # Main chat interface
│       └── [conversationId]/
│           └── page.tsx    # Individual conversation view
├── components/
│   ├── ChatSidebar.tsx     # Conversation list
│   ├── MessageList.tsx     # Scrollable message feed
│   ├── MessageBubble.tsx   # Individual message rendering
│   ├── MessageInput.tsx    # Compose with attachments
│   ├── ConversationHeader.tsx
│   └── CreateGroupModal.tsx
├── hooks/
│   └── useWebSocket.ts    # WebSocket connection manager
├── lib/
│   ├── crypto.ts          # E2E encryption utilities
│   └── redis.ts           # Redis client singleton
└── types/
    └── message.ts         # TypeScript type definitions

server/
└── ws.ts                  # WebSocket server with Redis pub/sub
```

## License

MIT
