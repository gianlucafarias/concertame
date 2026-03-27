import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { BookingSlotSchema, ErrorSchema } from "../../lib/schemas.js";

export const registerAvailabilityRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/professionals/:id/availability",
    {
      schema: {
        tags: ["availability"],
        params: Type.Object({
          id: Type.String(),
        }),
        response: {
          200: Type.Array(BookingSlotSchema),
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const professional = await app.store.getProfessionalById(params.id);
      if (!professional) {
        return reply.code(404).send({ message: "Professional not found" });
      }
      return app.store.listAvailability(params.id);
    },
  );
};
