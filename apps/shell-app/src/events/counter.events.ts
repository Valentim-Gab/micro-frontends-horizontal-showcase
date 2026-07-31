import { useCounterStore } from "@/stores/counter";
import { publish, subscribe } from "@showcase/shared";

export function registerCounterEvents() {
  const store = useCounterStore();

  subscribe("counter:increment", () => {
    store.increment();

    publish("counter:changed", {
      value: store.count,
    });
  });
}
