import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { createId } from "../../lib/ids.js";
import { ErrorSchema, QuoteLineItemSchema, QuoteSchema } from "../../lib/schemas.js";

const QuoteBodySchema = Type.Object({
  scope: Type.String(),
  notes: Type.Optional(Type.String()),
  expiresAt: Type.String({ format: "date-time" }),
  lineItems: Type.Array(QuoteLineItemSchema),
});

export const registerQuoteRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/requests/:id/quote",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["quotes"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: QuoteSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const quote = await app.store.getQuoteByRequestId(params.id);
      if (!quote) {
        return reply.code(404).send({ message: "Quote not found" });
      }
      return quote;
    },
  );

  app.post(
    "/v1/requests/:id/quote",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["quotes"],
        params: Type.Object({
          id: Type.String(),
        }),
        body: QuoteBodySchema,
        response: {
          200: QuoteSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const body = request.body as {
        scope: string;
        notes?: string;
        expiresAt: string;
        lineItems: Array<{ id: string; label: string; detail: string; amountCents: number }>;
      };
      const requestEntity = await app.store.getRequestById(params.id);
      if (!requestEntity) {
        return reply.code(404).send({ message: "Request not found" });
      }

      const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      if (!professional || professional.id !== requestEntity.professionalId) {
        return reply.code(403).send({ message: "Only the assigned professional can quote this request" });
      }

      const quote = await app.store.createQuote(
        params.id,
        {
          id: createId("quote"),
          requestId: params.id,
          professionalId: requestEntity.professionalId,
          scope: body.scope,
          notes: body.notes,
          expiresAt: body.expiresAt,
          lineItems: body.lineItems,
        },
        request.viewer.userId,
      );
      app.userEvents.publish(requestEntity.clientUserId, {
        type: "quote.created",
        emittedAt: new Date().toISOString(),
        payload: { requestId: params.id, quoteId: quote.id },
      });
      return quote;
    },
  );

  app.post(
    "/v1/requests/:id/quote/approve",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["quotes"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: QuoteSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const requestEntity = await app.store.getRequestById(params.id);
      if (!requestEntity) {
        return reply.code(404).send({ message: "Request not found" });
      }

      if (requestEntity.clientUserId !== request.viewer.userId) {
        return reply.code(403).send({ message: "Only the client can approve this quote" });
      }

      const quote = await app.store.approveQuote(params.id, request.viewer.userId);
      const professionalUserId = (await app.store.getProfessionalById(requestEntity.professionalId))?.userId;
      if (professionalUserId) {
        app.userEvents.publish(professionalUserId, {
          type: "quote.approved",
          emittedAt: new Date().toISOString(),
          payload: { requestId: params.id, quoteId: quote.id },
        });
      }
      return quote;
    },
  );
};
