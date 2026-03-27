import type { Job, Processor } from "bullmq";
import { logger } from "../lib/logger.js";

export const queueNames = {
  outbox: "outbox",
  notifications: "notifications",
  geo: "geo",
  expirations: "expirations",
} as const;

export type QueueName = (typeof queueNames)[keyof typeof queueNames];

export const outboxProcessor: Processor = async (job: Job) => {
  logger.info({ jobId: job.id, name: job.name, payload: job.data }, "processing outbox event");
};

export const notificationProcessor: Processor = async (job: Job) => {
  logger.info({ jobId: job.id, name: job.name, payload: job.data }, "sending notification");
};

export const geoProcessor: Processor = async (job: Job) => {
  logger.info({ jobId: job.id, name: job.name, payload: job.data }, "processing geocoding job");
};

export const expirationsProcessor: Processor = async (job: Job) => {
  logger.info({ jobId: job.id, name: job.name, payload: job.data }, "processing expiration job");
};
