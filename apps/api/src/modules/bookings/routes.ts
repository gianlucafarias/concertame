import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { createId } from "../../lib/ids.js";
import { BookingSchema, ErrorSchema } from "../../lib/schemas.js";

export const registerBookingRoutes = async (app: FastifyInstance): Promise<void> => {
  app.post(
    "/v1/requests/:id/booking",
    {
      preHandler: app.authenticate,
      schema: {
        tags: ["bookings"],
        params: Type.Object({
          id: Type.String(),
        }),
        body: Type.Object({
          slotId: Type.String(),
        }),
        response: {
          200: BookingSchema,
          403: ErrorSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { id: string };
      const body = request.body as { slotId: string };
      const requestEntity = await app.store.getRequestById(params.id);
      if (!requestEntity) {
        return reply.code(404).send({ message: "Request not found" });
      }

      if (requestEntity.clientUserId !== request.viewer.userId) {
        return reply.code(403).send({ message: "Only the client can confirm a booking" });
      }

      const booking = await app.store.confirmBooking(params.id, body.slotId, request.viewer.userId, createId("booking"));
      const professionalUserId = (await app.store.getProfessionalById(requestEntity.professionalId))?.userId;
      if (professionalUserId) {
        app.userEvents.publish(professionalUserId, {
          type: "booking.confirmed",
          emittedAt: new Date().toISOString(),
          payload: { requestId: params.id, bookingId: booking.id },
        });
      }
      app.userEvents.publish(request.viewer.userId, {
        type: "booking.confirmed",
        emittedAt: new Date().toISOString(),
        payload: { requestId: params.id, bookingId: booking.id },
      });
      return booking;
    },
  );
};
