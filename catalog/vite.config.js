import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const modules = fileURLToPath(new URL("./node_modules/", import.meta.url));

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  // system/ 은 이 폴더 밖에 있어서 react 를 여기 node_modules 로 잇는다
  resolve: { alias: [{ find: /^react(\/.*)?$/, replacement: modules + "react$1" }] },
  server: { fs: { allow: [".."] } },
  build: { outDir: "dist", emptyOutDir: true },
});
