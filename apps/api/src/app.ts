import { createAppStore, type AppStore } from "@concertame/database";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import websocket from "@fastify/websocket";
import Fastify from "fastify";
import { authenticate } from "./plugins/auth.js";
import { ConversationSocketHub, UserEventsHub } from "./lib/realtime.js";
import { registerAvailabilityRoutes } from "./modules/availability/routes.js";
import { registerBookingRoutes } from "./modules/bookings/routes.js";
import { registerCatalogRoutes } from "./modules/catalog/routes.js";
import { registerConversationRoutes } from "./modules/conversations/routes.js";
import { registerIdentityRoutes } from "./modules/identity/routes.js";
import { registerNotificationRoutes } from "./modules/notifications/routes.js";
import { registerProfileRoutes } from "./modules/profiles/routes.js";
import { registerQuoteRoutes } from "./modules/quotes/routes.js";
import { registerRealtimeRoutes } from "./modules/realtime/routes.js";
import { registerServiceRequestRoutes } from "./modules/service-requests/routes.js";

export interface BuildAppOptions {
  store?: AppStore;
  databaseUrl?: string;
  seedDemoData?: boolean;
}

export const buildApp = async (options: BuildAppOptions = {}) => {
  const app = Fastify({
    logger: false,
  });
  const databaseUrl = options.databaseUrl ?? process.env.DATABASE_URL;
  const store = options.store ?? (
    databaseUrl
      ? await createAppStore({
          connectionString: databaseUrl,
          seedDemoData: options.seedDemoData,
        })
      : undefined
  );

  if (!store) {
    throw new Error("DATABASE_URL is required when no store is injected");
  }

  app.decorate("store", store);
  app.decorate("chatHub", new ConversationSocketHub());
  app.decorate("userEvents", new UserEventsHub());
  app.decorate("authenticate", authenticate);
  app.addHook("onClose", async () => {
    await app.store.close?.();
  });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(sensible);
  await app.register(websocket);
  await app.register(swagger, {
    openapi: {
      info: {
        title: "ConcertaMe API",
        version: "0.1.0",
      },
    },
  });
  await app.register(swaggerUi, {
    routePrefix: "/docs",
  });

  app.get("/health", async () => ({ status: "ok" }));
  app.get("/openapi.json", async () => app.swagger());

  await registerIdentityRoutes(app);
  await registerProfileRoutes(app);
  await registerCatalogRoutes(app);
  await registerAvailabilityRoutes(app);
  await registerServiceRequestRoutes(app);
  await registerQuoteRoutes(app);
  await registerBookingRoutes(app);
  await registerConversationRoutes(app);
  await registerNotificationRoutes(app);
  await registerRealtimeRoutes(app);

  return app;
};
