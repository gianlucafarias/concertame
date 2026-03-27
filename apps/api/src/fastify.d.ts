import type { AuthIdentity } from "@concertame/domain";
import type { AppStore } from "@concertame/database";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { ConversationSocketHub, UserEventsHub } from "./lib/realtime.js";

declare module "fastify" {
  interface FastifyInstance {
    store: AppStore;
    chatHub: ConversationSocketHub;
    userEvents: UserEventsHub;
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyRequest {
    viewer: AuthIdentity;
  }
}

export {};
