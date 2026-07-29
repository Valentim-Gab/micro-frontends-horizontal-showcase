import { fileURLToPath, URL } from "node:url";

import { defineConfig, Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import tailwindcss from "@tailwindcss/vite";
import federation from "@originjs/vite-plugin-federation";
import path from "node:path";
import fs from "node:fs";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    vueDevTools(),
    federation({
      name: "right-sidebar",
      filename: "remoteEntry.js",
      exposes: {
        "./AppRightSidebar": "./src/components/AppRightSidebar.vue",
      },
      shared: ["vue", "vue-router", "pinia"],
    }),
    fixFederationCss(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  build: {
    target: "esnext",
    // minify: false,
    cssCodeSplit: false,
  },
});

/**
 * Workaround for https://github.com/originjs/vite-plugin-federation/issues/740.
 * Vite 8 (Rolldown) produces `__v__css__` virtual IDs instead of real CSS file arrays,
 * which causes `dynamicLoadingCss()` in remoteEntry.js to throw "e.forEach is not a function".
 * CSS is already injected into JS via vite-plugin-css-injected-by-js, so replacing
 * the virtual ID strings with empty arrays is safe.
 */
function fixFederationCss(): Plugin {
  return {
    name: "fix-federation-css",
    apply: "build",
    closeBundle() {
      const assetsDir = path.resolve(__dirname, "dist/assets");
      const remoteEntry = path.join(assetsDir, "remoteEntry.js");
      if (!fs.existsSync(remoteEntry)) return;
      const cssFile = fs.readdirSync(assetsDir).find(f => /^style-.*\.css$/.test(f));
      let code = fs.readFileSync(remoteEntry, "utf8");
      const replacement = cssFile ? `a(["./${cssFile}"],` : "a([],";
      code = code.replace(/a\(`__v__css__[^`]+`,/g, replacement);
      fs.writeFileSync(remoteEntry, code);
    },
  };
}
