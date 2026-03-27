import { Type } from "@sinclair/typebox";
import type { FastifyInstance } from "fastify";
import { normalizeSearchFilters } from "../geo/service.js";
import {
  ErrorSchema,
  ProfessionalProfileSchema,
  ProfessionalSummarySchema,
  ServiceCategorySchema,
} from "../../lib/schemas.js";

export const registerCatalogRoutes = async (app: FastifyInstance): Promise<void> => {
  app.get(
    "/v1/categories",
    {
      schema: {
        tags: ["catalog"],
        response: {
          200: Type.Array(ServiceCategorySchema),
        },
      },
    },
    async () => app.store.listCategories(),
  );

  app.get(
    "/v1/search",
    {
      schema: {
        tags: ["catalog"],
        querystring: Type.Object({
          categoryId: Type.Optional(Type.String()),
          neighborhood: Type.Optional(Type.String()),
          radiusKm: Type.Optional(Type.String()),
          urgency: Type.Optional(Type.String()),
          maxStartingPriceCents: Type.Optional(Type.String()),
          minRating: Type.Optional(Type.String()),
          onlyAvailableToday: Type.Optional(Type.String()),
        }),
        response: {
          200: Type.Object({
            results: Type.Array(ProfessionalSummarySchema),
          }),
        },
      },
    },
    async (request) => ({
      results: await app.store.searchProfessionals(normalizeSearchFilters(request.query as Record<string, string>)),
    }),
  );

  app.get(
    "/v1/professionals",
    {
      schema: {
        tags: ["catalog"],
        response: {
          200: Type.Array(ProfessionalSummarySchema),
        },
      },
    },
    async () => app.store.listProfessionals(),
  );

  app.get(
    "/v1/professionals/:slug",
    {
      schema: {
        tags: ["catalog"],
        params: Type.Object({
          slug: Type.String(),
        }),
        response: {
          200: ProfessionalProfileSchema,
          404: ErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { slug: string };
      const profile = await app.store.getProfessionalBySlug(params.slug);
      if (!profile) {
        return reply.code(404).send({ message: "Professional not found" });
      }
      return profile;
    },
  );
};
