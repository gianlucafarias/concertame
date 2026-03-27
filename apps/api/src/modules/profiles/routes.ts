import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { ClientProfileSchema, ErrorSchema, ProfessionalProfileSchema } from "../../lib/schemas.js";

export const registerProfileRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/profiles/client",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["profiles"],
        response: {
          200: ClientProfileSchema,
          401: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const profile = await app.store.getClientProfile(request.viewer.userId);
      if (!profile) {
        return reply.code(404).send({ message: "Client profile not found" });
      }
      return profile;
    },
  );

  app.get(
    "/v1/profiles/professional",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["profiles"],
        response: {
          200: ProfessionalProfileSchema,
          401: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const profile = await app.store.getProfessionalProfileByUserId(request.viewer.userId);
      if (!profile) {
        return reply.code(404).send({ message: "Professional profile not found" });
      }
      return profile;
    },
  );
};
