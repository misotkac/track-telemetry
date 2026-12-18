import { defineConfig } from "vite";

export default defineConfig({
  root: "src",
  publicDir: false,
  server: {
    fs: {
      // allow fetching data/*.json from the repo root during dev
      allow: [".."],
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
