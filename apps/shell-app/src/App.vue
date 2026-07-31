<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { RouterView } from "vue-router";

const AppHeader = defineAsyncComponent(() => import("header/AppHeader"));
const AppRightSidebar = defineAsyncComponent(() => import("right-sidebar/AppRightSidebar"));

const msgPropTest = "Hello from shell-app";
</script>

<template>
  <div class="relative w-full">
    <AppHeader :msg="msgPropTest">
      <div>Teste slot</div>
    </AppHeader>
    <AppRightSidebar />
    <RouterView />
  </div>
</template>
