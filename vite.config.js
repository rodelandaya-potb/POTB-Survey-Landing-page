import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Ang admin (POTB Survey Backend) ay hiwalay na app. Dito lang ipinapasa ang
// http://localhost:5173/admin papunta sa admin dev server (default: port 5174).
const ADMIN_URL = "http://localhost:5174";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      "/admin": {
        target: ADMIN_URL,
        changeOrigin: true,
        ws: true,
        // /admin -> /admin/ (hinihingi ng base ng admin app)
        rewrite: (path) => (path === "/admin" ? "/admin/" : path),
      },
    },
  },
});
