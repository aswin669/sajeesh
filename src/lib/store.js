import { useSyncExternalStore } from "react";

// Tiny global store: shared by React components, the WebGL scene and the sound engine.
const state = {
  entered: false, // preloader finished and the user clicked "enter"
  sound: false, // sound on/off
  scene: "home", // which point-cloud shape the scene shows
  hover: null, // what the cursor is over: null | "link" | "view" | "drag"
  transitioning: false,
};
const listeners = new Set();

export const store = {
  get: () => state,
  set(patch) {
    let changed = false;
    for (const k in patch) if (state[k] !== patch[k]) { state[k] = patch[k]; changed = true; }
    if (changed) listeners.forEach((l) => l(state));
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

export function useStore(selector) {
  return useSyncExternalStore(store.subscribe, () => selector(state));
}
