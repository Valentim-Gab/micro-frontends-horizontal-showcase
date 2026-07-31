<script setup lang="ts">
import { useCounterStore } from '@/stores/counter';

const counterStore = useCounterStore();

</script>

<template>
  <main class="p-8">
    <h1 class="text-4xl font-bold text-primary">Testando</h1>
    <div class="text-2xl mt-8">Contador: {{ counterStore.count }}</div>
    <div class="mt-8"><button class="py-2 px-4 cursor-pointer bg-primary text-white font-medium rounded" @click="counterStore.increment">Incrementar</button></div>
  </main>
</template>
