export {};

declare global {
  interface Window {
    __MICRO_FRONTENDS_EVENT_BUS__?: EventTarget;
  }
}