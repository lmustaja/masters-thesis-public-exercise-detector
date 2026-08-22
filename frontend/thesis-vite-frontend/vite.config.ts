import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // port: 8085,
    port: 3000,
    cors: true,
    proxy: {
      "/api": {
        target: "http://localhost:8085",
        // changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
      },
    },
  },
});
