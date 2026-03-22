"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "@/components/MessageBubble";
import type { Message } from "@/types/message";

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const shouldShowDate = (index: number) => {
    if (index === 0) return true;
    const curr = new Date(messages[index].timestamp);
    const prev = new Date(messages[index - 1].timestamp);
    return curr.toDateString() !== prev.toDateString();
  };

  const formatDate = (ts: number) => {
    const date = new Date(ts);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div
      ref={containerRef}
      className="message-scroll flex-1 overflow-y-auto px-4 py-4"
    >
      {messages.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center text-text-muted">
          <p className="text-sm">No messages yet</p>
          <p className="mt-1 text-xs">Send a message to start the conversation</p>
        </div>
      )}

      {messages.map((message, index) => (
        <div key={message.id}>
          {shouldShowDate(index) && (
            <div className="my-4 flex items-center justify-center">
              <span className="rounded-full bg-bg-surface px-3 py-1 text-xs font-medium text-text-muted">
                {formatDate(message.timestamp)}
              </span>
            </div>
          )}
          <MessageBubble
            message={message}
            isOwn={message.senderId === currentUserId}
            showSender={
              index === 0 ||
              messages[index - 1].senderId !== message.senderId ||
              shouldShowDate(index)
            }
          />
        </div>
      ))}

      <div ref={bottomRef} />
    </div>
  );
}
