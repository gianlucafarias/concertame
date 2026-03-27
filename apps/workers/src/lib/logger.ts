import pino from "pino";

export const logger = pino({
  name: "concertame-workers",
  level: process.env.LOG_LEVEL ?? "info",
});
