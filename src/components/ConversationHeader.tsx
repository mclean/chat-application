"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Shield,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import type { Conversation } from "@/types/message";

interface ConversationHeaderProps {
  conversation: Conversation;
  isConnected: boolean;
}

export function ConversationHeader({
  conversation,
  isConnected,
}: ConversationHeaderProps) {
  const [showDetails, setShowDetails] = useState(false);

  const onlineParticipants = conversation.participants.filter((p) => p.online);
  const isGroupChat = conversation.type === "group";

  const statusText = isGroupChat
    ? `${conversation.participants.length} members, ${onlineParticipants.length} online`
    : onlineParticipants.length > 0
    ? "Online"
    : "Offline";

  return (
    <>
      <header className="flex items-center justify-between border-b border-border bg-bg-secondary px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Back button (mobile) */}
          <Link
            href="/chat"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary md:hidden"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          {/* Avatar */}
          <div className="relative">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                isGroupChat
                  ? "bg-accent/20 text-accent"
                  : "bg-bg-tertiary text-text-secondary"
              }`}
            >
              {isGroupChat ? (
                <Users className="h-5 w-5" />
              ) : (
                (conversation.name ?? "?")
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            {!isGroupChat && onlineParticipants.length > 0 && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-bg-secondary bg-success" />
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">{conversation.name}</h2>
              {conversation.encrypted && (
                <span className="encryption-badge flex items-center gap-1 text-xs font-medium">
                  <Shield className="h-3 w-3" />
                  Encrypted
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {isConnected ? (
                <Wifi className="h-3 w-3 text-success" />
              ) : (
                <WifiOff className="h-3 w-3 text-danger" />
              )}
              <p className="text-xs text-text-muted">{statusText}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            title="Voice call"
          >
            <Phone className="h-5 w-5" />
          </button>
          <button
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            title="Video call"
          >
            <Video className="h-5 w-5" />
          </button>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            title="Details"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Expandable details panel */}
      {showDetails && (
        <div className="border-b border-border bg-bg-surface px-6 py-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
            Participants
          </h3>
          <div className="space-y-2">
            {conversation.participants.map((p) => (
              <div key={p.userId} className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-bg-tertiary text-xs font-semibold text-text-secondary">
                    {p.displayName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  {p.online && (
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-bg-surface bg-success" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{p.displayName}</p>
                  <p className="text-xs text-text-muted">
                    {p.role === "admin" ? "Admin" : "Member"}
                  </p>
                </div>
                <span
                  className={`text-xs ${
                    p.online ? "text-success" : "text-text-muted"
                  }`}
                >
                  {p.online ? "online" : "offline"}
                </span>
              </div>
            ))}
          </div>

          {conversation.encrypted && (
            <div className="mt-4 rounded-lg bg-success/10 px-3 py-2">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-success" />
                <p className="text-xs text-success">
                  Messages are end-to-end encrypted. Only participants in this
                  conversation can read them.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
