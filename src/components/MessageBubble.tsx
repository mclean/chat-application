"use client";

import { Shield, Check, CheckCheck, Clock, AlertCircle, Paperclip } from "lucide-react";
import type { Message } from "@/types/message";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showSender: boolean;
}

export function MessageBubble({ message, isOwn, showSender }: MessageBubbleProps) {
  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });

  const StatusIcon = () => {
    switch (message.status) {
      case "sending":
        return <Clock className="h-3 w-3 text-text-muted" />;
      case "sent":
        return <Check className="h-3 w-3 text-text-muted" />;
      case "delivered":
        return <CheckCheck className="h-3 w-3 text-text-muted" />;
      case "read":
        return <CheckCheck className="h-3 w-3 text-accent" />;
      case "failed":
        return <AlertCircle className="h-3 w-3 text-danger" />;
      default:
        return null;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div
      className={`message-enter mb-1 flex ${isOwn ? "justify-end" : "justify-start"} ${
        showSender ? "mt-3" : "mt-0.5"
      }`}
    >
      <div className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
        {/* Sender name */}
        {showSender && !isOwn && (
          <p className="mb-1 px-3 text-xs font-semibold text-accent">
            {message.senderName}
          </p>
        )}

        {/* Bubble */}
        <div
          className={`relative rounded-2xl px-4 py-2.5 ${
            isOwn
              ? "rounded-br-md bg-bubble-own text-white"
              : "rounded-bl-md bg-bubble-other text-text-primary"
          }`}
        >
          {/* Message content */}
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {message.content}
          </p>

          {/* File attachment */}
          {message.attachment && (
            <div
              className={`mt-2 flex items-center gap-2 rounded-lg p-2 ${
                isOwn ? "bg-white/10" : "bg-white/5"
              }`}
            >
              <Paperclip className="h-4 w-4 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {message.attachment.name}
                </p>
                <p className="text-xs opacity-60">
                  {formatFileSize(message.attachment.size)}
                </p>
              </div>
            </div>
          )}

          {/* Timestamp + status row */}
          <div
            className={`mt-1 flex items-center gap-1.5 ${
              isOwn ? "justify-end" : "justify-start"
            }`}
          >
            {message.encrypted && (
              <Shield className="h-3 w-3 text-success/70" />
            )}
            <span
              className={`text-[10px] ${
                isOwn ? "text-white/50" : "text-text-muted"
              }`}
            >
              {formatTime(message.timestamp)}
            </span>
            {isOwn && <StatusIcon />}
          </div>
        </div>
      </div>
    </div>
  );
}
