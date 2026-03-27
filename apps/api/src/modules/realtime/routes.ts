import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import type WebSocket from "ws";
import { createId } from "../../lib/ids.js";
import { ErrorSchema, MessageSchema } from "../../lib/schemas.js";

export const registerRealtimeRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/events",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["realtime"],
        response: {
          200: Type.Object({
            stream: Type.String(),
          }),
          401: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      reply.raw.setHeader("Content-Type", "text/event-stream");
      reply.raw.setHeader("Cache-Control", "no-cache");
      reply.raw.setHeader("Connection", "keep-alive");
      reply.raw.write("event: ready\ndata: {\"type\":\"ready\"}\n\n");
      app.userEvents.subscribe(request.viewer.userId, reply.raw);
      reply.raw.on("close", () => app.userEvents.unsubscribe(request.viewer.userId, reply.raw));
      return reply.hijack();
    },
  );

  app.get(
    "/v1/ws/conversations/:id",
    {
      websocket: true,
      preHandler: app.authenticate,
      schema: {
        tags: ["realtime"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: MessageSchema,
        },
      },
    },
    (socket: WebSocket, request) => {
      const params = request.params as { id: string };
      void (async () => {
        const conversation = await app.store.getConversationById(params.id);
        if (!conversation || !conversation.participantUserIds.includes(request.viewer.userId)) {
          socket.close(4403, "Forbidden");
          return;
        }

        app.chatHub.subscribe(params.id, socket);
        socket.on("close", () => app.chatHub.unsubscribe(params.id, socket));
        socket.on("message", (raw: Buffer) => {
          void (async () => {
            try {
              const decoded = JSON.parse(raw.toString()) as { body?: string };
              if (!decoded.body?.trim()) {
                return;
              }
              const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
              const message = await app.store.appendMessage({
                id: createId("msg"),
                conversationId: params.id,
                senderUserId: request.viewer.userId,
                senderRole: professional ? "professional" : "client",
                body: decoded.body.trim(),
              });
              app.chatHub.publishMessage(params.id, message);
            } catch {
              socket.send(JSON.stringify({ type: "error", message: "Invalid message payload" }));
            }
          })();
        });
      })();
    },
  );
};
