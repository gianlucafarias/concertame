import { Queue, Worker } from "bullmq";
import { createAppStore } from "@concertame/database";
import { getWorkersConfig } from "./lib/config.js";
import { logger } from "./lib/logger.js";
import {
  expirationsProcessor,
  geoProcessor,
  notificationProcessor,
  outboxProcessor,
  queueNames,
} from "./jobs/definitions.js";

const start = async (): Promise<void> => {
  const config = getWorkersConfig();
  const connection = {
    url: config.redisUrl,
    maxRetriesPerRequest: null,
  };
  const store = await createAppStore({
    connectionString: config.databaseUrl,
  });

  const outboxQueue = new Queue(queueNames.outbox, { connection });
  const notificationsQueue = new Queue(queueNames.notifications, { connection });
  const geoQueue = new Queue(queueNames.geo, { connection });
  const expirationsQueue = new Queue(queueNames.expirations, { connection });

  new Worker(queueNames.outbox, outboxProcessor, { connection });
  new Worker(queueNames.notifications, notificationProcessor, { connection });
  new Worker(queueNames.geo, geoProcessor, { connection });
  new Worker(queueNames.expirations, expirationsProcessor, { connection });

  const pendingOutbox = await store.takeOutboxBatch();
  await store.close?.();
  for (const event of pendingOutbox) {
    await outboxQueue.add(event.eventType, event.payload);
  }

  logger.info(
    {
      redisUrl: config.redisUrl,
      bootstrappedOutboxEvents: pendingOutbox.length,
      queues: [outboxQueue.name, notificationsQueue.name, geoQueue.name, expirationsQueue.name],
    },
    "workers started",
  );
};

start().catch((error) => {
  logger.error({ err: error }, "workers failed to start");
  process.exit(1);
});
