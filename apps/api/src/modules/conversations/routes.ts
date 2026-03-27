import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { createId } from "../../lib/ids.js";
import { ConversationSchema, ErrorSchema, MessageSchema } from "../../lib/schemas.js";

export const registerConversationRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/requests/:id/conversation",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["conversations"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: ConversationSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const conversation = await app.store.getConversationByRequestId(params.id);
      if (!conversation) {
        return reply.code(404).send({ message: "Conversation not found" });
      }
      if (!conversation.participantUserIds.includes(request.viewer.userId)) {
        return reply.code(403).send({ message: "Forbidden" });
      }
      return conversation;
    },
  );

  app.get(
    "/v1/conversations/:id/messages",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["conversations"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: Type.Array(MessageSchema),
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const conversation = await app.store.getConversationById(params.id);
      if (!conversation) {
        return reply.code(404).send({ message: "Conversation not found" });
      }
      if (!conversation.participantUserIds.includes(request.viewer.userId)) {
        return reply.code(403).send({ message: "Forbidden" });
      }
      return app.store.listMessages(params.id);
    },
  );

  app.post(
    "/v1/conversations/:id/messages",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["conversations"],
        params: Type.Object({
          id: Type.String(),
        }),
        body: Type.Object({
          body: Type.String({ minLength: 1 }),
        }),
        response: {
          200: MessageSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const body = request.body as { body: string };
      const conversation = await app.store.getConversationById(params.id);
      if (!conversation) {
        return reply.code(404).send({ message: "Conversation not found" });
      }
      if (!conversation.participantUserIds.includes(request.viewer.userId)) {
        return reply.code(403).send({ message: "Forbidden" });
      }

      const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      const message = await app.store.appendMessage({
        id: createId("msg"),
        conversationId: params.id,
        senderUserId: request.viewer.userId,
        senderRole: professional ? "professional" : "client",
        body: body.body,
      });
      app.chatHub.publishMessage(params.id, message);
      for (const userId of conversation.participantUserIds) {
        if (userId !== request.viewer.userId) {
          app.userEvents.publish(userId, {
            type: "message.sent",
            emittedAt: message.createdAt,
            payload: { conversationId: params.id, messageId: message.id },
          });
        }
      }
      return message;
    },
  );
};
