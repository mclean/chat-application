export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  publicKey?: string;
  lastSeen: number;
  online: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  encrypted: boolean;
  timestamp: number;
  editedAt?: number;
  replyToId?: string;
  attachment?: FileAttachment;
  status: MessageStatus;
  readBy: string[];
}

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
  encryptedKey?: string;
}

export interface Conversation {
  id: string;
  type: "direct" | "group";
  name?: string;
  avatarUrl?: string;
  participants: Participant[];
  lastMessage?: Message;
  unreadCount: number;
  encrypted: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Participant {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  role: "admin" | "member";
  joinedAt: number;
  online: boolean;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  username: string;
  isTyping: boolean;
}

export type WSMessageType =
  | "message"
  | "message_ack"
  | "typing"
  | "presence"
  | "read_receipt"
  | "conversation_update"
  | "error"
  | "auth";

export interface WSMessage {
  type: WSMessageType;
  payload: unknown;
  timestamp: number;
}

export interface AuthPayload {
  token: string;
  userId: string;
}

export interface PresencePayload {
  userId: string;
  online: boolean;
  lastSeen: number;
}
