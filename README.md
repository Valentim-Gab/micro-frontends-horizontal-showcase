<div align="center">

# Micro-Frontends Horizontal Showcase

Português | [English](README.en.md)

Vitrine de arquitetura de **micro-frontends horizontais** com Vue 3, Vite e Module Federation: uma aplicação host compõe, em tempo de execução, partes da tela servidas por aplicações independentes.

![Vue](https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Module Federation](https://img.shields.io/badge/Module_Federation-1E293B?style=for-the-badge&logo=webpack&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-FFD859?style=for-the-badge&logo=pinia&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm_workspaces-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

</div>

## Sobre o projeto

Em micro-frontends **horizontais**, uma mesma tela é dividida em pedaços que pertencem a aplicações diferentes. Cada pedaço pode ser desenvolvido, executado e publicado de forma independente, e o host monta a página final carregando esses pedaços em tempo de execução.

Este repositório é um laboratório dessa ideia. Uma aplicação **shell** (host) carrega um **header** e uma **sidebar direita** que vivem em aplicações separadas, cada uma com seu próprio servidor Vite. As três conversam entre si sem se importar diretamente, por meio de um barramento de eventos tipado compartilhado no monorepo.

O foco é mostrar, na prática, os pontos que costumam ser difíceis nessa arquitetura: compartilhamento de dependências sem duplicar o Vue, comunicação entre aplicações isoladas, estado centralizado no host e um design system comum.

## Funcionalidades

- **Composição em tempo de execução**: o shell importa `header/AppHeader` e `right-sidebar/AppRightSidebar` de outros servidores via `remoteEntry.js`, com `defineAsyncComponent`.
- **Props e slots atravessando a fronteira**: o shell passa a prop `msg` e conteúdo de slot para o header remoto, como faria com um componente local.
- **Comunicação entre micro-frontends**: o botão "Incrementar" da sidebar publica `counter:increment`; o shell trata o evento, atualiza o estado e publica `counter:changed`; o header escuta e mostra o novo valor.
- **Estado no host**: o contador vive em uma store Pinia no shell, que também pode ser incrementada pela própria página inicial.
- **HMR entre aplicações**: com `dev.remoteHmr`, alterações nos remotos refletem no host durante o desenvolvimento.
- **Tokens visuais compartilhados**: a cor primária e demais tokens vêm de um pacote de design system usado por todas as aplicações.

## Arquitetura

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
        Bus["@showcase/shared<br/>event bus tipado"]
        DS["@showcase/design-system<br/>tokens CSS"]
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

O Module Federation compartilha `vue` e `pinia` como **singletons** (`shareStrategy: "loaded-first"`), então host e remotos usam a mesma instância das bibliotecas. As URLs dos remotos vêm de variáveis de ambiente, o que permite apontar o shell para outros ambientes sem mudar código.

## Tecnologias

### Aplicações

| Tecnologia | Para quê |
|---|---|
| Vue 3.5 (Composition API, `<script setup>`) | Componentes do host e dos remotos |
| Vite + `@module-federation/vite` | Servidor de desenvolvimento, build e exposição/consumo de módulos remotos |
| TypeScript + vue-tsc | Tipagem das aplicações, dos eventos e checagem de tipos dos SFCs |
| Pinia | Store do contador centralizada no shell |
| Vue Router | Roteamento do host (`HomeView`) |
| Tailwind CSS 4 (`@tailwindcss/vite`) | Estilização utilitária em cada aplicação |
| vite-plugin-vue-devtools | Inspeção dos componentes em desenvolvimento |

### Monorepo e qualidade

| Tecnologia | Para quê |
|---|---|
| pnpm workspaces | Organização de `apps/*` e `packages/*` e execução paralela das três aplicações |
| `@showcase/shared` | Barramento de eventos tipado usado por todas as aplicações |
| `@showcase/design-system` | Tokens CSS compartilhados (ex.: `--primary`) |
| ESLint + oxlint | Linting |
| oxfmt / Prettier | Formatação |

## Destaques técnicos

**Barramento de eventos tipado.** O pacote `@showcase/shared` cria um único `EventTarget` em `window.__MICRO_FRONTENDS_EVENT_BUS__` e expõe `publish` e `subscribe` sobre `CustomEvent`. Os eventos são declarados na interface `AppEvents`, então o nome e o payload são checados pelo TypeScript em todas as aplicações:

```ts
export interface AppEvents {
  'counter:increment': void
  'counter:changed': { value: number }
  'auth:login': { id: string; name: string }
  'auth:logout': void
  'theme:changed': 'light' | 'dark'
}
```

Por ficar no `window`, o barramento continua único mesmo quando cada micro-frontend carrega sua própria cópia do pacote. `subscribe` devolve a função de cancelamento, que o header chama em `onUnmounted`. Além do contador, o contrato já prevê eventos de autenticação e de tema.

**Fluxo de dados unidirecional.** Os remotos não alteram estado do host diretamente: a sidebar apenas emite uma intenção (`counter:increment`), o shell decide o que fazer em `registerCounterEvents()` e anuncia o resultado (`counter:changed`). Isso mantém os micro-frontends desacoplados e o estado com um único dono.

**Dependências compartilhadas.** `vue` e `pinia` são declarados como `shared` com `singleton: true`, evitando duas instâncias do Vue na página, problema clássico em micro-frontends. O host gera `manifest` e usa `remoteHmr` para uma experiência de desenvolvimento próxima à de uma aplicação única.

**Configuração por ambiente.** Cada remoto lê `VITE_PORT` e o shell resolve `VITE_HEADER_URL` e `VITE_RIGHT_SIDEBAR_URL` em `.env.development`, separando a topologia do código.

## Estrutura do projeto

```
micro-frontends-horizontal-showcase/
├── apps/
│   ├── shell-app/              # host: compõe os remotos, Pinia, Router
│   │   ├── module-federation.config.ts
│   │   └── src/
│   │       ├── App.vue
│   │       ├── events/counter.events.ts
│   │       ├── stores/counter.ts
│   │       └── views/HomeView.vue
│   ├── header-mfe/             # remoto: expõe ./AppHeader
│   └── right-sidebar-mfe/      # remoto: expõe ./AppRightSidebar
├── packages/
│   ├── shared/                 # @showcase/shared: event bus tipado
│   └── design-system/          # @showcase/design-system: tokens CSS
├── package.json
└── pnpm-workspace.yaml
```

## Como executar

Pré-requisitos: Node.js e pnpm.

```bash
pnpm install
pnpm dev
```

O script `dev` sobe as três aplicações em paralelo:

| Aplicação | Endereço |
|---|---|
| shell-app (host) | http://localhost:5173 |
| header-mfe | http://localhost:5174 |
| right-sidebar-mfe | http://localhost:5175 |

Abra o shell em http://localhost:5173. As URLs dos remotos ficam em `apps/shell-app/.env.development`:

```env
VITE_HEADER_URL=http://localhost:5174
VITE_RIGHT_SIDEBAR_URL=http://localhost:5175
```

## Autor

**Gabriel Valentim Xavier de Arruda**, desenvolvedor de software Full Stack e Tech Lead, com foco em Frontend.

[![Portfólio](https://img.shields.io/badge/Portfólio-valentim.software-8B6CF0?style=flat-square)](https://valentim.software)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-valentim--gab-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/valentim-gab)
[![GitHub](https://img.shields.io/badge/GitHub-Valentim--Gab-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Valentim-Gab)
