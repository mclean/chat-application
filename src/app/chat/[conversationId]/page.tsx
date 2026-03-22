"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { ChatSidebar } from "@/components/ChatSidebar";
import { MessageList } from "@/components/MessageList";
import { MessageInput } from "@/components/MessageInput";
import { ConversationHeader } from "@/components/ConversationHeader";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { User, Message, Conversation } from "@/types/message";
import { v4 as uuidv4 } from "uuid";

const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    type: "direct",
    name: "Alice Chen",
    participants: [
      {
        userId: "u-alice",
        displayName: "Alice Chen",
        role: "member",
        joinedAt: Date.now() - 86400000,
        online: true,
      },
    ],
    unreadCount: 0,
    encrypted: true,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 120000,
  },
  {
    id: "conv-2",
    type: "group",
    name: "Project Alpha",
    participants: [
      {
        userId: "u-bob",
        displayName: "Bob Martinez",
        role: "admin",
        joinedAt: Date.now() - 172800000,
        online: false,
      },
      {
        userId: "u-carol",
        displayName: "Carol Park",
        role: "member",
        joinedAt: Date.now() - 172800000,
        online: true,
      },
      {
        userId: "u-dave",
        displayName: "Dave Wilson",
        role: "member",
        joinedAt: Date.now() - 86400000,
        online: false,
      },
    ],
    unreadCount: 3,
    encrypted: true,
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: "conv-3",
    type: "direct",
    name: "Eve Laurent",
    participants: [
      {
        userId: "u-eve",
        displayName: "Eve Laurent",
        role: "member",
        joinedAt: Date.now() - 604800000,
        online: false,
      },
    ],
    unreadCount: 0,
    encrypted: true,
    createdAt: Date.now() - 604800000,
    updatedAt: Date.now() - 7200000,
  },
];

const DEMO_MESSAGES: Record<string, Message[]> = {
  "conv-1": [
    {
      id: "m-100",
      conversationId: "conv-1",
      senderId: "u-alice",
      senderName: "Alice Chen",
      content: "Hey! Have you set up the key exchange yet?",
      encrypted: true,
      timestamp: Date.now() - 600000,
      status: "read",
      readBy: [],
    },
    {
      id: "m-101",
      conversationId: "conv-1",
      senderId: "self",
      senderName: "You",
      content: "Yes, just finished. ECDH with AES-256-GCM — should be solid.",
      encrypted: true,
      timestamp: Date.now() - 540000,
      status: "read",
      readBy: ["u-alice"],
    },
    {
      id: "m-102",
      conversationId: "conv-1",
      senderId: "u-alice",
      senderName: "Alice Chen",
      content: "Perfect. Let me verify the fingerprint on my end.",
      encrypted: true,
      timestamp: Date.now() - 480000,
      status: "read",
      readBy: [],
    },
    {
      id: "m-103",
      conversationId: "conv-1",
      senderId: "u-alice",
      senderName: "Alice Chen",
      content: "The encryption keys are synced!",
      encrypted: true,
      timestamp: Date.now() - 120000,
      status: "read",
      readBy: [],
    },
  ],
  "conv-2": [
    {
      id: "m-200",
      conversationId: "conv-2",
      senderId: "u-bob",
      senderName: "Bob Martinez",
      content: "Team, I'm working on the Redis pub/sub integration for scaling.",
      encrypted: true,
      timestamp: Date.now() - 7200000,
      status: "read",
      readBy: [],
    },
    {
      id: "m-201",
      conversationId: "conv-2",
      senderId: "u-carol",
      senderName: "Carol Park",
      content:
        "Nice! I finished the WebSocket reconnection logic with exponential backoff.",
      encrypted: true,
      timestamp: Date.now() - 5400000,
      status: "read",
      readBy: [],
    },
    {
      id: "m-202",
      conversationId: "conv-2",
      senderId: "self",
      senderName: "You",
      content:
        "The E2E encryption layer is ready. Using Web Crypto API for key derivation.",
      encrypted: true,
      timestamp: Date.now() - 4800000,
      status: "delivered",
      readBy: ["u-carol"],
    },
    {
      id: "m-203",
      conversationId: "conv-2",
      senderId: "u-bob",
      senderName: "Bob Martinez",
      content: "Pushed the latest build. Let me know if the tests pass.",
      encrypted: true,
      timestamp: Date.now() - 3600000,
      status: "delivered",
      readBy: [],
    },
  ],
  "conv-3": [
    {
      id: "m-300",
      conversationId: "conv-3",
      senderId: "self",
      senderName: "You",
      content: "Are you going to the security conference next week?",
      encrypted: true,
      timestamp: Date.now() - 14400000,
      status: "read",
      readBy: ["u-eve"],
    },
    {
      id: "m-301",
      conversationId: "conv-3",
      senderId: "u-eve",
      senderName: "Eve Laurent",
      content: "Yes! I'm presenting on post-quantum key exchange protocols.",
      encrypted: true,
      timestamp: Date.now() - 10800000,
      status: "read",
      readBy: [],
    },
    {
      id: "m-302",
      conversationId: "conv-3",
      senderId: "u-eve",
      senderName: "Eve Laurent",
      content: "See you at the conference tomorrow!",
      encrypted: true,
      timestamp: Date.now() - 7200000,
      status: "read",
      readBy: [],
    },
  ],
};

export default function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations] = useState<Conversation[]>(DEMO_CONVERSATIONS);

  const conversation = conversations.find((c) => c.id === conversationId);

  const { sendMessage: wsSend, isConnected } = useWebSocket(
    user?.id ?? null,
    (incoming) => {
      if (
        incoming.type === "message" &&
        (incoming.payload as Message).conversationId === conversationId
      ) {
        setMessages((prev) => [...prev, incoming.payload as Message]);
      }
    }
  );

  useEffect(() => {
    const stored = localStorage.getItem("chat_user");
    if (!stored) {
      router.push("/");
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  useEffect(() => {
    // Load demo messages for this conversation
    setMessages(DEMO_MESSAGES[conversationId] ?? []);
  }, [conversationId]);

  const handleSend = (content: string, attachment?: File) => {
    if (!user || !content.trim()) return;

    const newMessage: Message = {
      id: uuidv4(),
      conversationId,
      senderId: "self",
      senderName: user.displayName,
      content: content.trim(),
      encrypted: true,
      timestamp: Date.now(),
      status: "sending",
      readBy: [],
      attachment: attachment
        ? {
            id: uuidv4(),
            name: attachment.name,
            size: attachment.size,
            mimeType: attachment.type,
            url: URL.createObjectURL(attachment),
          }
        : undefined,
    };

    setMessages((prev) => [...prev, newMessage]);

    wsSend({
      type: "message",
      payload: newMessage,
      timestamp: Date.now(),
    });

    // Simulate delivery after a short delay
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === newMessage.id ? { ...m, status: "delivered" as const } : m
        )
      );
    }, 800);
  };

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <ChatSidebar
        conversations={conversations}
        currentUser={user}
        activeConversationId={conversationId}
      />

      {/* Main chat area */}
      <div className="flex flex-1 flex-col bg-bg-primary">
        {conversation ? (
          <>
            <ConversationHeader
              conversation={conversation}
              isConnected={isConnected}
            />
            <MessageList messages={messages} currentUserId="self" />
            <MessageInput
              onSend={handleSend}
              conversationId={conversationId}
              disabled={!isConnected}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-text-muted">Conversation not found</p>
          </div>
        )}
      </div>
    </div>
  );
}
