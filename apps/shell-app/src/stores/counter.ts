import { ref, computed } from "vue";
import { defineStore } from "pinia";
import { publish } from "@showcase/shared";

export const useCounterStore = defineStore("counter", () => {
  const count = ref(0);
  const doubleCount = computed(() => count.value * 2);

  const increment = () => {
    count.value++;

    publish("counter:changed", {
      value: count.value,
    });
  }

  return { count, doubleCount, increment };
});
