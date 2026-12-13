"use client";

import { useSyncExternalStore } from "react";

export function createPreviewStore<T>(initialValue: T) {
  let state = initialValue;

  const listeners = new Set<() => void>();

  function subscribe(listener: () => void) {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function getSnapshot() {
    return state;
  }

  function getServerSnapshot() {
    return initialValue;
  }

  function update(updater: (previous: T) => T) {
    const nextState = updater(state);

    if (Object.is(state, nextState)) {
      return;
    }

    state = nextState;

    listeners.forEach((listener) => listener());
  }

  function useStore() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  }

  return {
    useStore,
    getSnapshot,
    update,
  };
}
