<script setup lang="ts">
import { subscribe } from "@showcase/shared";
import { onMounted, onUnmounted, ref } from "vue";
import "@/assets/tailwind.css";

defineProps<{
  msg: string;
}>();

const count = ref(0);

let unsubscribe: (() => void) | undefined;

onMounted(() => {
  unsubscribe = subscribe("counter:changed", (payload: { value: number }) => {
    count.value = payload.value;
  });
});

onUnmounted(() => {
  unsubscribe?.();
});
</script>

<template>
  <header class="w-full p-6 h-24 flex items-center bg-primary text-2xl text-white font-bold">
    Testando header ({{ msg }}) - Contador: {{ count }}
    <slot />
  </header>
</template>
