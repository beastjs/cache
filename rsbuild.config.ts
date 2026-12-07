import { fileURLToPath } from "node:url";
import { defineConfig } from "@rsbuild/core";
import { pluginTailwindcss } from "@rsbuild/plugin-tailwindcss";
import { beastOctane } from "beast-tsrx/rsbuild";
import { beastDevtools } from "@beastjs/devtools/rsbuild";
import { beastPageBuilder } from "@beastjs/page-builder/rsbuild";

const devtools = process.env.STOCKROOM_DEVTOOLS === "1";

export default defineConfig({
  source: { entry: { index: "./src/main.ts" } },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  html: { template: "./index.html" },
  plugins: [
    pluginTailwindcss(),
    ...beastOctane({ octane: { profile: devtools && process.env.NODE_ENV !== "production" } }),
    ...(devtools ? [beastDevtools(), beastPageBuilder()] : []),
  ],
});
