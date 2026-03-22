"use client";

import { useState } from "react";
import { X, Users, Shield, UserPlus, Search } from "lucide-react";

interface CreateGroupModalProps {
  onClose: () => void;
}

// In production, these would come from the backend.
const AVAILABLE_CONTACTS = [
  { userId: "u-alice", displayName: "Alice Chen", username: "alice", online: true },
  { userId: "u-bob", displayName: "Bob Martinez", username: "bob", online: false },
  { userId: "u-carol", displayName: "Carol Park", username: "carol", online: true },
  { userId: "u-dave", displayName: "Dave Wilson", username: "dave", online: false },
  { userId: "u-eve", displayName: "Eve Laurent", username: "eve", online: false },
];

export function CreateGroupModal({ onClose }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredContacts = AVAILABLE_CONTACTS.filter(
    (c) =>
      c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreate = () => {
    if (!groupName.trim() || selectedUsers.length < 1) return;

    // In production, this would call the API to create the group.
    // For now, just log and close.
    console.log("Creating group:", {
      name: groupName.trim(),
      members: selectedUsers,
    });

    onClose();
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-2xl border border-border bg-bg-secondary shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-semibold">New Group Chat</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Group name */}
          <div className="mb-5">
            <label
              htmlFor="groupName"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Group Name
            </label>
            <input
              id="groupName"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name"
              className="w-full rounded-xl border border-border bg-bg-input px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* Encryption notice */}
          <div className="mb-5 flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2">
            <Shield className="h-4 w-4 flex-shrink-0 text-success" />
            <p className="text-xs text-success">
              Group messages will be end-to-end encrypted
            </p>
          </div>

          {/* Member search */}
          <div className="mb-3">
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Add Members
              {selectedUsers.length > 0 && (
                <span className="ml-2 text-accent">
                  ({selectedUsers.length} selected)
                </span>
              )}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contacts..."
                className="w-full rounded-xl border border-border bg-bg-input py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Selected chips */}
          {selectedUsers.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {selectedUsers.map((userId) => {
                const contact = AVAILABLE_CONTACTS.find(
                  (c) => c.userId === userId
                );
                if (!contact) return null;
                return (
                  <button
                    key={userId}
                    onClick={() => toggleUser(userId)}
                    className="flex items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent/30"
                  >
                    {contact.displayName}
                    <X className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Contact list */}
          <div className="max-h-48 overflow-y-auto rounded-xl border border-border">
            {filteredContacts.map((contact) => {
              const isSelected = selectedUsers.includes(contact.userId);
              return (
                <button
                  key={contact.userId}
                  onClick={() => toggleUser(contact.userId)}
                  className={`flex w-full items-center gap-3 px-4 py-3 transition-colors ${
                    isSelected ? "bg-accent/10" : "hover:bg-bg-hover"
                  }`}
                >
                  <div className="relative">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-tertiary text-xs font-semibold text-text-secondary">
                      {getInitials(contact.displayName)}
                    </div>
                    {contact.online && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-bg-secondary bg-success" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium">{contact.displayName}</p>
                    <p className="text-xs text-text-muted">
                      @{contact.username}
                    </p>
                  </div>
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                      isSelected
                        ? "border-accent bg-accent"
                        : "border-border"
                    }`}
                  >
                    {isSelected && (
                      <UserPlus className="h-3 w-3 text-white" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-hover"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!groupName.trim() || selectedUsers.length < 1}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
}
