import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.spec.ts"],
  },
  resolve: {
    alias: {
      "@concertame/domain": path.resolve(__dirname, "../../packages/domain/src/index.ts"),
      "@concertame/database": path.resolve(__dirname, "../../packages/database/src/index.ts"),
    },
  },
});
