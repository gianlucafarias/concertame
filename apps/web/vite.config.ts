import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@concertame/sdk": path.resolve(__dirname, "../../packages/sdk/src/index.ts"),
      "@concertame/domain": path.resolve(__dirname, "../../packages/domain/src/index.ts"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "leaflet", "react-leaflet", "@react-leaflet/core"],
  },
}));
