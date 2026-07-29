import { createModuleFederationConfig } from "@module-federation/vite";
import { dependencies } from "./package.json";

export default createModuleFederationConfig({
  dts: false,
  dev: {
    remoteHmr: true,
  },
  name: "shell",
  shareStrategy: "loaded-first",
  manifest: true,

  remotes: {
    header: {
      type: "module",
      name: "header",
      entry: "http://localhost:4173/remoteEntry.js",
    },

    "right-sidebar": {
      type: "module",
      name: "right-sidebar",
      entry: "http://localhost:4174/remoteEntry.js",
    },
  },
  filename: "remoteEntry.js",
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
