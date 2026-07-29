import { createModuleFederationConfig } from "@module-federation/vite";
import { dependencies } from "./package.json";

export default createModuleFederationConfig({
  dts: false,
  dev: {
    remoteHmr: true,
  },
  filename: "remoteEntry.js",
  name: "header",
  shareStrategy: "loaded-first",
  exposes: {
    "./AppHeader": "./src/components/AppHeader.vue",
  },

  shared: {
    pinia: {
      requiredVersion: dependencies.pinia,
      singleton: true,
    },
    vue: {
      requiredVersion: dependencies.vue,
      singleton: true,
    },
  },
});
