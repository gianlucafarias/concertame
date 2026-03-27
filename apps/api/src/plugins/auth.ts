import type { FastifyReply, FastifyRequest } from "fastify";

export const authenticate = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
  const app = request.server;
  const headerValue = request.headers["x-demo-user-id"];
  const userId = Array.isArray(headerValue) ? (headerValue[0] ?? "client-1") : (headerValue ?? "client-1");
  const identity = await app.store.getIdentity(userId);

  if (!identity) {
    await reply.code(401).send({ message: `Unknown demo user '${userId}'` });
    return;
  }

  request.viewer = identity;
};
