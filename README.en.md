<div align="center">

# Micro-Frontends Horizontal Showcase

[Português](README.md) | English

A showcase of **horizontal micro-frontends** architecture with Vue 3, Vite and Module Federation: a host application composes, at runtime, parts of the screen served by independent applications.

![Vue](https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Module Federation](https://img.shields.io/badge/Module_Federation-1E293B?style=for-the-badge&logo=webpack&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-FFD859?style=for-the-badge&logo=pinia&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm_workspaces-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

</div>

## About

In **horizontal** micro-frontends, a single screen is split into pieces owned by different applications. Each piece can be developed, run and deployed independently, and the host assembles the final page by loading those pieces at runtime.

This repository is a lab for that idea. A **shell** application (the host) loads a **header** and a **right sidebar** that live in separate applications, each with its own Vite server. The three talk to each other without importing one another directly, through a typed event bus shared in the monorepo.

The focus is to show, in practice, the parts that are usually hard in this architecture: sharing dependencies without duplicating Vue, communication between isolated applications, state owned by the host, and a common design system.

## Features

- **Runtime composition**: the shell imports `header/AppHeader` and `right-sidebar/AppRightSidebar` from other servers via `remoteEntry.js`, using `defineAsyncComponent`.
- **Props and slots across the boundary**: the shell passes the `msg` prop and slot content to the remote header, just like a local component.
- **Cross micro-frontend communication**: the sidebar's "Incrementar" button publishes `counter:increment`; the shell handles the event, updates the state and publishes `counter:changed`; the header listens and shows the new value.
- **State in the host**: the counter lives in a Pinia store in the shell, which the home page can also increment.
- **Cross-application HMR**: with `dev.remoteHmr`, changes in the remotes show up in the host during development.
- **Shared visual tokens**: the primary color and other tokens come from a design system package used by every application.

## Architecture

```mermaid
flowchart LR
    subgraph Host["shell-app :5173"]
        App["App.vue"]
        Store["Pinia: counter"]
        Router["Vue Router: HomeView"]
    end

    subgraph R1["header-mfe :5174"]
        Header["./AppHeader"]
    end

    subgraph R2["right-sidebar-mfe :5175"]
        Sidebar["./AppRightSidebar"]
    end

    subgraph Pkgs["packages"]
        Bus["@showcase/shared<br/>typed event bus"]
        DS["@showcase/design-system<br/>CSS tokens"]
    end

    App -- "remoteEntry.js" --> Header
    App -- "remoteEntry.js" --> Sidebar
    Sidebar -- "counter:increment" --> Bus
    Bus -- "counter:increment" --> Store
    Store -- "counter:changed" --> Bus
    Bus -- "counter:changed" --> Header
    DS -.-> Host
    DS -.-> R1
    DS -.-> R2
```

Module Federation shares `vue` and `pinia` as **singletons** (`shareStrategy: "loaded-first"`), so the host and the remotes use the same library instance. Remote URLs come from environment variables, so the shell can point to other environments without code changes.

## Tech stack

### Applications

| Technology | Used for |
|---|---|
| Vue 3.5 (Composition API, `<script setup>`) | Host and remote components |
| Vite + `@module-federation/vite` | Dev server, build, and exposing/consuming remote modules |
| TypeScript + vue-tsc | Typing for apps and events, and type checking of SFCs |
| Pinia | Counter store owned by the shell |
| Vue Router | Host routing (`HomeView`) |
| Tailwind CSS 4 (`@tailwindcss/vite`) | Utility-first styling in each application |
| vite-plugin-vue-devtools | Component inspection during development |

### Monorepo and code quality

| Technology | Used for |
|---|---|
| pnpm workspaces | Organizing `apps/*` and `packages/*` and running the three apps in parallel |
| `@showcase/shared` | Typed event bus used by every application |
| `@showcase/design-system` | Shared CSS tokens (e.g. `--primary`) |
| ESLint + oxlint | Linting |
| oxfmt / Prettier | Formatting |

## Technical highlights

**Typed event bus.** The `@showcase/shared` package creates a single `EventTarget` at `window.__MICRO_FRONTENDS_EVENT_BUS__` and exposes `publish` and `subscribe` on top of `CustomEvent`. Events are declared in the `AppEvents` interface, so names and payloads are checked by TypeScript in every application:

```ts
export interface AppEvents {
  'counter:increment': void
  'counter:changed': { value: number }
  'auth:login': { id: string; name: string }
  'auth:logout': void
  'theme:changed': 'light' | 'dark'
}
```

Because it lives on `window`, the bus stays unique even when each micro-frontend loads its own copy of the package. `subscribe` returns its unsubscribe function, which the header calls in `onUnmounted`. Besides the counter, the contract already covers authentication and theme events.

**One-way data flow.** Remotes never change host state directly: the sidebar only emits an intent (`counter:increment`), the shell decides what to do in `registerCounterEvents()` and announces the result (`counter:changed`). This keeps the micro-frontends decoupled and the state with a single owner.

**Shared dependencies.** `vue` and `pinia` are declared as `shared` with `singleton: true`, avoiding two Vue instances on the page, a classic micro-frontend problem. The host generates a `manifest` and uses `remoteHmr` for a development experience close to a single application.

**Per-environment configuration.** Each remote reads `VITE_PORT`, and the shell resolves `VITE_HEADER_URL` and `VITE_RIGHT_SIDEBAR_URL` from `.env.development`, keeping topology out of the code.

## Project structure

```
micro-frontends-horizontal-showcase/
├── apps/
│   ├── shell-app/              # host: composes the remotes, Pinia, Router
│   │   ├── module-federation.config.ts
│   │   └── src/
│   │       ├── App.vue
│   │       ├── events/counter.events.ts
│   │       ├── stores/counter.ts
│   │       └── views/HomeView.vue
│   ├── header-mfe/             # remote: exposes ./AppHeader
│   └── right-sidebar-mfe/      # remote: exposes ./AppRightSidebar
├── packages/
│   ├── shared/                 # @showcase/shared: typed event bus
│   └── design-system/          # @showcase/design-system: CSS tokens
├── package.json
└── pnpm-workspace.yaml
```

## Getting started

Requirements: Node.js and pnpm.

```bash
pnpm install
pnpm dev
```

The `dev` script starts the three applications in parallel:

| Application | Address |
|---|---|
| shell-app (host) | http://localhost:5173 |
| header-mfe | http://localhost:5174 |
| right-sidebar-mfe | http://localhost:5175 |

Open the shell at http://localhost:5173. Remote URLs are set in `apps/shell-app/.env.development`:

```env
VITE_HEADER_URL=http://localhost:5174
VITE_RIGHT_SIDEBAR_URL=http://localhost:5175
```

## Author

**Gabriel Valentim Xavier de Arruda**, Full Stack software developer and Tech Lead, focused on Frontend.

[![Portfolio](https://img.shields.io/badge/Portfolio-valentim.software-8B6CF0?style=flat-square)](https://valentim.software)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-valentim--gab-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/valentim-gab)
[![GitHub](https://img.shields.io/badge/GitHub-Valentim--Gab-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Valentim-Gab)
