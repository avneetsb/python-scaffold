import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Dev: forward API calls to Traefik on the host (same-origin in prod).
      "/api": { target: "http://localhost:80", changeOrigin: true },
      "/ml": { target: "http://localhost:80", changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    // Playwright owns e2e/ (scaffold-ogp.8.4.1); vitest runs only the unit suite.
    exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
  },
});
