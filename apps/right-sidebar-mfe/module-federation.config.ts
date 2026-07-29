import { createModuleFederationConfig } from '@module-federation/vite'
import { dependencies } from './package.json'

export default createModuleFederationConfig({
  dts: false,
  dev: {
    remoteHmr: true,
  },
  filename: 'remoteEntry.js',
  name: 'right-sidebar',
  shareStrategy: 'loaded-first',

  exposes: {
    './AppRightSidebar': './src/components/AppRightSidebar.vue',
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
})
