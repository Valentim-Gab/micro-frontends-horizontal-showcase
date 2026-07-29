<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { RouterView } from "vue-router";

const AppHeader = defineAsyncComponent(() => import("header/AppHeader"));
const AppRightSidebar = defineAsyncComponent(() => import("right-sidebar/AppRightSidebar"));
</script>

<template>
  <div clas="relative w-full">
    <AppHeader />
    <AppRightSidebar />
    <RouterView />
  </div>
</template>
