import type { EntityId } from "./common.js";

export type ConversationStatus = "pending" | "open" | "closed";

export type MessageSenderRole = "client" | "professional" | "system";

export interface Conversation {
  id: EntityId;
  requestId: EntityId;
  participantUserIds: EntityId[];
  status: ConversationStatus;
  openedAt?: string;
  lastMessageAt?: string;
}

export interface Message {
  id: EntityId;
  conversationId: EntityId;
  senderUserId: EntityId;
  senderRole: MessageSenderRole;
  kind: "text" | "system";
  body: string;
  createdAt: string;
}
