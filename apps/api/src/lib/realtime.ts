import type { ServerResponse } from "node:http";
import type { Message } from "@concertame/domain";
import type WebSocket from "ws";

export interface UserEventEnvelope {
  type: string;
  emittedAt: string;
  payload: Record<string, unknown>;
}

export class UserEventsHub {
  private subscribers = new Map<string, Set<ServerResponse>>();

  subscribe(userId: string, response: ServerResponse): void {
    const bucket = this.subscribers.get(userId) ?? new Set<ServerResponse>();
    bucket.add(response);
    this.subscribers.set(userId, bucket);
  }

  unsubscribe(userId: string, response: ServerResponse): void {
    const bucket = this.subscribers.get(userId);
    if (!bucket) return;
    bucket.delete(response);
    if (bucket.size === 0) {
      this.subscribers.delete(userId);
    }
  }

  publish(userId: string, event: UserEventEnvelope): void {
    const bucket = this.subscribers.get(userId);
    if (!bucket) return;
    const chunk = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
    for (const response of bucket) {
      response.write(chunk);
    }
  }
}

export class ConversationSocketHub {
  private subscribers = new Map<string, Set<WebSocket>>();

  subscribe(conversationId: string, socket: WebSocket): void {
    const bucket = this.subscribers.get(conversationId) ?? new Set<WebSocket>();
    bucket.add(socket);
    this.subscribers.set(conversationId, bucket);
  }

  unsubscribe(conversationId: string, socket: WebSocket): void {
    const bucket = this.subscribers.get(conversationId);
    if (!bucket) return;
    bucket.delete(socket);
    if (bucket.size === 0) {
      this.subscribers.delete(conversationId);
    }
  }

  publishMessage(conversationId: string, message: Message): void {
    const bucket = this.subscribers.get(conversationId);
    if (!bucket) return;
    const payload = JSON.stringify({ type: "message.sent", payload: message });
    for (const socket of bucket) {
      if (socket.readyState === socket.OPEN) {
        socket.send(payload);
      }
    }
  }
}
