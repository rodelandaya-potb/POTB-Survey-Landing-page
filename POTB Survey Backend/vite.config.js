import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "/admin/": para gumana ang admin kapag dumaan sa http://localhost:5173/admin
// (proxy ng frontend) at kapag direkta sa http://localhost:5174/admin/
export default defineConfig({
  base: "/admin/",
  plugins: [react()],
  server: { port: 5174 },
});
