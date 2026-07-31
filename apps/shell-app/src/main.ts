import "./assets/main.css";
import "@showcase/design-system/styles/tokens.css";
import "./assets/tailwind.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import { registerCounterEvents } from "./events/counter.events.ts";

const app = createApp(App);

app.use(createPinia());
app.use(router);

registerCounterEvents();

app.mount("#app");
