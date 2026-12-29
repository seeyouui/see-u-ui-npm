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
      processor: "vue",
      entryRoot: "src",
      outDirs: "dist",
      include: ["src/**/*.ts", "src/**/*.vue"],
      afterDiagnostic(diagnostics) {
        if (diagnostics.length) throw new Error("Declaration generation reported type errors.");
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, "bundle.ts"),
      name: "SeeYouUI",
      fileName: "index",
    },
    rolldownOptions: {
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
