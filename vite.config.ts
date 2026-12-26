import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import path from "path";

export default defineConfig({
  plugins: [
    vue(),
    dts({
      rollupTypes: false,
      entryRoot: "src",
      outDir: "dist",
      include: ["src/**/*.ts", "src/**/*.vue"],
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, "bundle.ts"),
      name: "SeeYouUI",
      fileName: "index",
    },
    rollupOptions: {
      external: ["vue", "@dcloudio/uni-app", "@dcloudio/uni-runtime"],

      output: {
        exports: "named",

        globals: {
          vue: "Vue",
          "@dcloudio/uni-app": "UniApp"
        },
      },
    },
    minify: false,
    outDir: "dist",
  },
});
