/* Vite build and servers for the RahatNet org apps.
   One page per organisation app (<app>/index.html), built to dist/; the dev and preview servers forward /rahatnet to the backend (W6).
   Used by: npm run dev / build / preview. Depends on: index.html, <app>/index.html, src/main.tsx, BACKEND_URL. */
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const ROOT = import.meta.dirname;
const APP_PAGES = ["district", "camp", "rescue", "boatcoop", "ngo", "auditor", "demo"];
// The RahatNet backend (uvicorn rahatnet.node_server:app); override with BACKEND_URL=http://host:port.
const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";
// The apps call the API on their own origin; these servers forward it, so the backend needs no CORS.
// The alert feed is behind the backend's intake token: the proxy adds it (INTAKE_TOKEN=... npm run dev), never the browser bundle.
const INTAKE_TOKEN = process.env.INTAKE_TOKEN;
const API_PROXY = {
  "/rahatnet/v1/alerts": {
    target: BACKEND,
    changeOrigin: true,
    headers: INTAKE_TOKEN ? { authorization: `Bearer ${INTAKE_TOKEN}` } : {}
  },
  "/rahatnet": { target: BACKEND, changeOrigin: true }
};

export default defineConfig({
  base: "/",
  plugins: [react()],
  server: { port: 5173, proxy: API_PROXY },
  preview: { port: 4173, proxy: API_PROXY },
  build: {
    rollupOptions: {
      input: Object.fromEntries([
        ["launcher", resolve(ROOT, "index.html")],
        ...APP_PAGES.map((page) => [page, resolve(ROOT, page, "index.html")])
      ])
    }
  },
  test: { include: ["src/**/*.test.ts"] }
});
