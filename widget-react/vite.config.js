import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Ensure we build to a predictable location
    outDir: "../widget-dist",
    emptyOutDir: true,
  },
  base: "./", // Relative paths for easier embedding
});
