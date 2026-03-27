import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { createId } from "../../lib/ids.js";
import { ErrorSchema, RequestTimelineEntrySchema, ServiceRequestSchema } from "../../lib/schemas.js";

const RequestCreateBody = Type.Object({
  professionalId: Type.String(),
  categoryId: Type.String(),
  urgency: Type.Union([Type.Literal("urgent"), Type.Literal("today"), Type.Literal("scheduled")]),
  serviceAddress: Type.String(),
  neighborhood: Type.String(),
  issueTitle: Type.String(),
  details: Type.String(),
  intakeSummary: Type.String(),
  requestedWindow: Type.String(),
});

export const registerServiceRequestRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/requests",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["service-requests"],
        response: {
          200: Type.Array(ServiceRequestSchema),
          401: ErrorSchema,
        },
      },
    },
    async (request) => app.store.listRequestsForUser(request.viewer.userId),
  );

  app.post(
    "/v1/requests",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["service-requests"],
        body: RequestCreateBody,
        response: {
          200: Type.Object({
            request: ServiceRequestSchema,
            timelineEntry: RequestTimelineEntrySchema,
            idempotentReplay: Type.Boolean(),
          }),
          401: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const body = request.body as {
        professionalId: string;
        categoryId: string;
        urgency: "urgent" | "today" | "scheduled";
        serviceAddress: string;
        neighborhood: string;
        issueTitle: string;
        details: string;
        intakeSummary: string;
        requestedWindow: string;
      };
      const idempotencyKey = request.headers["idempotency-key"];
      const normalizedKey = Array.isArray(idempotencyKey) ? idempotencyKey[0] : idempotencyKey;
      const replay = await app.store.findIdempotency("create-request", normalizedKey);

      if (replay) {
        return {
          ...(replay.response as {
            request: unknown;
            timelineEntry: unknown;
          }),
          idempotentReplay: true,
        };
      }

      const created = await app.store.createRequest(
        {
          id: createId("req"),
          clientUserId: request.viewer.userId,
          professionalId: body.professionalId,
          categoryId: body.categoryId,
          urgency: body.urgency,
          serviceAddress: body.serviceAddress,
          neighborhood: body.neighborhood,
          issueTitle: body.issueTitle,
          details: body.details,
          intakeSummary: body.intakeSummary,
          requestedWindow: body.requestedWindow,
        },
        request.viewer.userId,
      );

      const response = {
        request: created.request,
        timelineEntry: created.timelineEntry,
        idempotentReplay: false,
      };

      if (normalizedKey) {
        await app.store.saveIdempotency("create-request", normalizedKey, response as unknown as Record<string, unknown>);
      }

      const professionalUserId = (await app.store.getProfessionalById(created.request.professionalId))?.userId;
      if (professionalUserId) {
        app.userEvents.publish(professionalUserId, {
          type: "service_request.created",
          emittedAt: new Date().toISOString(),
          payload: { requestId: created.request.id },
        });
      }

      return reply.code(200).send(response);
    },
  );

  app.get(
    "/v1/requests/:id",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["service-requests"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: Type.Object({
            request: ServiceRequestSchema,
            timeline: Type.Array(RequestTimelineEntrySchema),
          }),
          401: ErrorSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const current = await app.store.getRequestById(params.id);
      if (!current) {
        return reply.code(404).send({ message: "Request not found" });
      }
      const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      if (
        current.clientUserId !== request.viewer.userId &&
        professional?.id !== current.professionalId
      ) {
        return reply.code(403).send({ message: "Forbidden" });
      }
      return {
        request: current,
        timeline: await app.store.getRequestTimeline(params.id),
      };
    },
  );

  app.post(
    "/v1/requests/:id/accept",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["service-requests"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: ServiceRequestSchema,
          401: ErrorSchema,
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

      const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      if (!professional || professional.id !== requestEntity.professionalId) {
        return reply.code(403).send({ message: "Only the assigned professional can accept this request" });
      }

      const updated = await app.store.acceptRequest(params.id, request.viewer.userId, createId("conv"));
      app.userEvents.publish(updated.clientUserId, {
        type: "service_request.accepted",
        emittedAt: new Date().toISOString(),
        payload: { requestId: updated.id },
      });
      return updated;
    },
  );

  app.post(
    "/v1/requests/:id/reject",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["service-requests"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: ServiceRequestSchema,
          401: ErrorSchema,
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

      const professional = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      if (!professional || professional.id !== requestEntity.professionalId) {
        return reply.code(403).send({ message: "Only the assigned professional can reject this request" });
      }

      const updated = await app.store.rejectRequest(params.id, request.viewer.userId);
      app.userEvents.publish(updated.clientUserId, {
        type: "service_request.rejected",
        emittedAt: new Date().toISOString(),
        payload: { requestId: updated.id },
      });
      return updated;
    },
  );
};
