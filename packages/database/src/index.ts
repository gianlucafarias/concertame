import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createMemoryDatabase, MemoryDatabase } from "./memory-store.js";
import { createPostgresAppStore } from "./postgres-store.js";
import * as schema from "./schema.js";
import type { AppStore } from "./store.js";

export * from "./demo-data.js";
export * from "./memory-store.js";
export * from "./postgres-store.js";
export * from "./ranking.js";
export * from "./schema.js";
export type { AppStore, AppStoreCreateQuote, AppStoreCreateRequest } from "./store.js";

export interface PostgresDatabase {
  client: postgres.Sql;
  db: ReturnType<typeof drizzle<typeof schema>>;
}

export const createPostgresDatabase = (connectionString: string): PostgresDatabase => {
  const client = postgres(connectionString);
  return {
    client,
    db: drizzle(client, { schema }),
  };
};

export const createDemoDatabase = (): MemoryDatabase => createMemoryDatabase();

export interface CreateAppStoreOptions {
  connectionString: string;
  seedDemoData?: boolean;
}

export const createAppStore = async (options: CreateAppStoreOptions): Promise<AppStore> =>
  createPostgresAppStore({
    connectionString: options.connectionString,
    seedDemoData: options.seedDemoData,
  });
