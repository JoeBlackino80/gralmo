import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { localDuffelSearch } from "./scripts/local-duffel-search.mjs";

export default defineConfig({
  plugins: [react(), localDuffelSearch()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
  },
});
