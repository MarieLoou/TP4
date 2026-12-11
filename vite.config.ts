import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from 'vite'
import tailwindcss from "@tailwindcss/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: { alias: { "@": "/src" } },
  server: {
  port: 5173,
  strictPort: true,
  proxy: {
  "/api": {
  target: "http://localhost:3001",
  rewrite: (path) => path.replace(/^\/api/, ""),
  },
  },
  },
});

