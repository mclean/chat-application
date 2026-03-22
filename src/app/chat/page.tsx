"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { ChatSidebar } from "@/components/ChatSidebar";
import type { User, Conversation } from "@/types/message";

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
    lastMessage: {
      id: "m-1",
      conversationId: "conv-1",
      senderId: "u-alice",
      senderName: "Alice Chen",
      content: "The encryption keys are synced!",
      encrypted: true,
      timestamp: Date.now() - 120000,
      status: "read",
      readBy: [],
    },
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
    lastMessage: {
      id: "m-2",
      conversationId: "conv-2",
      senderId: "u-bob",
      senderName: "Bob Martinez",
      content: "Pushed the latest build. Let me know if the tests pass.",
      encrypted: true,
      timestamp: Date.now() - 3600000,
      status: "delivered",
      readBy: [],
    },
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
    lastMessage: {
      id: "m-3",
      conversationId: "conv-3",
      senderId: "u-eve",
      senderName: "Eve Laurent",
      content: "See you at the conference tomorrow!",
      encrypted: true,
      timestamp: Date.now() - 7200000,
      status: "read",
      readBy: [],
    },
    unreadCount: 0,
    encrypted: true,
    createdAt: Date.now() - 604800000,
    updatedAt: Date.now() - 7200000,
  },
];

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [conversations] = useState<Conversation[]>(DEMO_CONVERSATIONS);

  useEffect(() => {
    const stored = localStorage.getItem("chat_user");
    if (!stored) {
      router.push("/");
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <ChatSidebar
        conversations={conversations}
        currentUser={user}
        activeConversationId={null}
      />

      {/* Empty state */}
      <div className="flex flex-1 flex-col items-center justify-center bg-bg-primary">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-bg-surface">
          <MessageCircle className="h-10 w-10 text-text-muted" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-text-secondary">
          Select a conversation
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Choose from your existing chats or start a new one
        </p>
      </div>
    </div>
  );
}
