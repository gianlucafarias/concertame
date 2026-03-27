import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { AuthIdentitySchema, ClientProfileSchema, ErrorSchema } from "../../lib/schemas.js";

export const registerIdentityRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/auth/session",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["identity"],
        response: {
          200: Type.Object({
            identity: AuthIdentitySchema,
          }),
          401: ErrorSchema,
        },
      },
    },
    async (request) => ({ identity: request.viewer }),
  );

  app.get(
    "/v1/me",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["identity"],
        response: {
          200: Type.Object({
            identity: AuthIdentitySchema,
            clientProfile: Type.Optional(ClientProfileSchema),
          }),
          401: ErrorSchema,
        },
      },
    },
    async (request) => ({
      identity: request.viewer,
      clientProfile: await app.store.getClientProfile(request.viewer.userId),
    }),
  );
};
