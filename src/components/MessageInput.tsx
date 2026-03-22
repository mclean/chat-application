"use client";

import { useState, useRef, useCallback } from "react";
import {
  Send,
  Paperclip,
  Smile,
  X,
  Image as ImageIcon,
  FileText,
} from "lucide-react";

interface MessageInputProps {
  onSend: (content: string, attachment?: File) => void;
  conversationId: string;
  disabled?: boolean;
}

const EMOJI_SHORTCUTS = [
  "😊", "😂", "❤️", "👍", "🔥", "🎉", "😎", "🤔",
  "👋", "🙏", "💯", "✨", "🚀", "💬", "🔒", "✅",
];

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!content.trim() && !attachment) return;

      onSend(content, attachment ?? undefined);
      setContent("");
      setAttachment(null);
      textareaRef.current?.focus();
    },
    [content, attachment, onSend]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        alert("File size must be under 25 MB");
        return;
      }
      setAttachment(file);
    }
    // Reset input so the same file can be re-selected
    e.target.value = "";
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return ImageIcon;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="border-t border-border bg-bg-secondary px-4 py-3">
      {/* Attachment preview */}
      {attachment && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-bg-surface px-3 py-2">
          {(() => {
            const Icon = getFileIcon(attachment.type);
            return <Icon className="h-4 w-4 text-accent" />;
          })()}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-text-primary">
              {attachment.name}
            </p>
            <p className="text-xs text-text-muted">
              {formatFileSize(attachment.size)}
            </p>
          </div>
          <button
            onClick={() => setAttachment(null)}
            className="rounded p-1 text-text-muted hover:text-danger"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <div className="mb-2 flex flex-wrap gap-1 rounded-lg bg-bg-surface p-2">
          {EMOJI_SHORTCUTS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                setContent((prev) => prev + emoji);
                textareaRef.current?.focus();
              }}
              className="rounded p-1.5 text-lg transition-colors hover:bg-bg-hover"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg p-2.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            title="Attach file"
          >
            <Paperclip className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setShowEmoji((prev) => !prev)}
            className={`rounded-lg p-2.5 transition-colors hover:bg-bg-hover ${
              showEmoji ? "text-accent" : "text-text-muted hover:text-text-primary"
            }`}
            title="Emoji"
          >
            <Smile className="h-5 w-5" />
          </button>
        </div>

        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          disabled={disabled}
          rows={1}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-border bg-bg-input px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={disabled || (!content.trim() && !attachment)}
          className="rounded-xl bg-accent p-3 text-white transition-colors hover:bg-accent-hover disabled:opacity-30"
          title="Send message"
        >
          <Send className="h-5 w-5" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt,.zip"
        />
      </form>
    </div>
  );
}
