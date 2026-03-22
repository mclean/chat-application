"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Users,
  Shield,
  Settings,
  LogOut,
} from "lucide-react";
import { CreateGroupModal } from "@/components/CreateGroupModal";
import type { User, Conversation } from "@/types/message";

interface ChatSidebarProps {
  conversations: Conversation[];
  currentUser: User;
  activeConversationId: string | null;
}

export function ChatSidebar({
  conversations,
  currentUser,
  activeConversationId,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showGroupModal, setShowGroupModal] = useState(false);

  const filtered = conversations.filter((c) =>
    (c.name ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return "now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return new Date(ts).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <>
      <aside className="flex h-full w-80 flex-col border-r border-border bg-bg-secondary">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            <h1 className="text-lg font-bold">SecureChat</h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowGroupModal(true)}
              className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
              title="New group"
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-xl bg-bg-input py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const onlineCount = conv.participants.filter(
              (p) => p.online
            ).length;

            return (
              <Link
                key={conv.id}
                href={`/chat/${conv.id}`}
                className={`flex items-center gap-3 px-3 py-3 transition-colors ${
                  isActive
                    ? "bg-bg-hover border-l-2 border-accent"
                    : "hover:bg-bg-hover/50"
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold ${
                      conv.type === "group"
                        ? "bg-accent/20 text-accent"
                        : "bg-bg-tertiary text-text-secondary"
                    }`}
                  >
                    {conv.type === "group" ? (
                      <Users className="h-5 w-5" />
                    ) : (
                      getInitials(conv.name ?? "?")
                    )}
                  </div>
                  {conv.type === "direct" &&
                    conv.participants[0]?.online && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-bg-secondary bg-success" />
                    )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="truncate text-sm font-semibold">
                      {conv.name}
                    </span>
                    {conv.lastMessage && (
                      <span className="flex-shrink-0 text-xs text-text-muted">
                        {formatTime(conv.lastMessage.timestamp)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="truncate text-xs text-text-muted">
                      {conv.lastMessage ? (
                        <>
                          {conv.type === "group" && (
                            <span className="text-text-secondary">
                              {conv.lastMessage.senderName.split(" ")[0]}:{" "}
                            </span>
                          )}
                          {conv.lastMessage.content}
                        </>
                      ) : (
                        "No messages yet"
                      )}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {conv.encrypted && (
                        <Shield className="h-3 w-3 text-success" />
                      )}
                      {conv.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                  {conv.type === "group" && (
                    <p className="mt-0.5 text-xs text-text-muted">
                      {conv.participants.length} members
                      {onlineCount > 0 && (
                        <span className="text-success">
                          {" "}
                          &middot; {onlineCount} online
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* User info */}
        <div className="flex items-center gap-3 border-t border-border px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
            {getInitials(currentUser.displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {currentUser.displayName}
            </p>
            <p className="truncate text-xs text-text-muted">
              @{currentUser.username}
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("chat_user");
              window.location.href = "/";
            }}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-danger"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {showGroupModal && (
        <CreateGroupModal onClose={() => setShowGroupModal(false)} />
      )}
    </>
  );
}
