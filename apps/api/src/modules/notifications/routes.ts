import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { ErrorSchema, NotificationSchema } from "../../lib/schemas.js";

export const registerNotificationRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/notifications",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["notifications"],
        response: {
          200: Type.Array(NotificationSchema),
          401: ErrorSchema,
        },
      },
    },
    async (request) => app.store.listNotifications(request.viewer.userId),
  );
};
