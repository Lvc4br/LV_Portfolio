import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // "/" for Vercel/Oracle; "/LV_Portfolio/" for the GitHub project Pages site.
  base: process.env.VITE_BASE_PATH || "/",
  server: {
    host: "localhost",
    port: 4173,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    globals: true,
  },
});
