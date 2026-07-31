import type { AppEvents } from "./events";

const bus =
  window.__MICRO_FRONTENDS_EVENT_BUS__ ??
  (window.__MICRO_FRONTENDS_EVENT_BUS__ = new EventTarget());


export function publish<K extends keyof AppEvents>(
  event: K,
  payload: AppEvents[K],
) {
  bus.dispatchEvent(
    new CustomEvent(event, {
      detail: payload,
    }),
  );
}


export function subscribe<K extends keyof AppEvents>(
  event: K,
  callback: (payload: AppEvents[K]) => void,
) {
  const handler = (e: Event) =>
    callback((e as CustomEvent<AppEvents[K]>).detail);

  bus.addEventListener(event, handler);

  return () => bus.removeEventListener(event, handler);
}