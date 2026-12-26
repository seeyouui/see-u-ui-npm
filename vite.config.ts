import { defineConfig, type Plugin } from "vite";
import { initPreContext, uniPrePlugin } from "@dcloudio/uni-cli-shared";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import path from "path";

// Preprocess the library bundles before Vue and TypeScript strip platform comments.
// The package entry stays in src/ for each consuming uni-app build to compile.
const h5: Plugin = {
  name: "see-u-ui:h5",
  enforce: "pre",
  configResolved(config) {
    initPreContext("h5");
    h5.transform = uniPrePlugin(config, { include: "src/**" }).transform;
  },
};

export default defineConfig({
  plugins: [
    h5,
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
