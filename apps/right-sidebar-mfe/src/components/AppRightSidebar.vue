<script setup lang="ts">
import '@/assets/tailwind.css'
import { publish } from '@showcase/shared'

const increment = () => {
  publish('counter:increment', undefined)
}
</script>

<template>
  <aside class="right-sidebar h-dvh w-100 bg-yellow-600 fixed right-0 p-2">
    <h2>Right Sidebar</h2>
    <p>This is the right sidebar component.</p>
    <div class="mt-8">
      <button
        class="py-2 px-4 cursor-pointer bg-primary text-white font-medium rounded"
        @click="increment"
      >
        Incrementar
      </button>
    </div>
  </aside>
</template>
