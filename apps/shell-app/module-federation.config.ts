import { createModuleFederationConfig } from "@module-federation/vite";
import { dependencies } from "./package.json";

export default createModuleFederationConfig((env: Record<string, string>) => {
  return {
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
        entry: `${env.VITE_HEADER_URL}/remoteEntry.js`,
      },

      "right-sidebar": {
        type: "module",
        name: "right-sidebar",
        entry: `${env.VITE_RIGHT_SIDEBAR_URL}/remoteEntry.js`,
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
  };
});
