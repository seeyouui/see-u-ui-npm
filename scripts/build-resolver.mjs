import { copyFileSync } from "node:fs";
import { build } from "vite";

// Vite loads its config in Node before the app can transpile TypeScript.
await build({
  configFile: false,
  build: {
    emptyOutDir: false,
    lib: { entry: "src/resolver.ts", formats: ["es", "cjs"], fileName: "resolver" },
    rolldownOptions: { output: { exports: "named" } },
  },
});
copyFileSync("dist/resolver.d.ts", "dist/resolver.d.cts");
