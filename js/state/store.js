import { blankProgress } from "./migrations.js";

export function createStore(initial = blankProgress()) {
  let state = Object.freeze({ ...initial });
  let revision = 0;
  const listeners = new Set();

  return {
    getState: () => state,
    getRevision: () => revision,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update(updater, reason = "update") {
      const next = typeof updater === "function" ? updater(state) : updater;
      if (next === state) return;
      state = Object.freeze(next);
      revision += 1;
      for (const listener of listeners) listener(state, reason, revision);
    },
    replace(next, reason = "replace") {
      state = Object.freeze(next);
      revision += 1;
      for (const listener of listeners) listener(state, reason, revision);
    },
  };
}
