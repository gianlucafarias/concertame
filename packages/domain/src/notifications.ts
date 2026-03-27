import type { EntityId } from "./common.js";

export type NotificationTopic =
  | "request_status_changed"
  | "quote_created"
  | "quote_approved"
  | "booking_confirmed"
  | "message_received";

export interface Notification {
  id: EntityId;
  userId: EntityId;
  topic: NotificationTopic;
  title: string;
  body: string;
  link: string;
  readAt?: string;
  createdAt: string;
  payload?: Record<string, string>;
}
