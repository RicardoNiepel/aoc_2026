import path from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

// Vite only watches files it has already loaded. Watching data/ as well means a day
// fetched while the dev server is running shows up without a restart.
const watchData: Plugin = {
  name: "watch-data",
  configureServer(server) {
    server.watcher.add(path.resolve(server.config.root, "../data"));
  },
};

export default defineConfig({
  plugins: [watchData],
  build: {
    // Phaser alone is about 1.3 MB, so the default 500 kB warning would show on every build.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,
    // Day scenes import puzzle data from ../data, which sits outside web/.
    fs: { allow: [".."] },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
