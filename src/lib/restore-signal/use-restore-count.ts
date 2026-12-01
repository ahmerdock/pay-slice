import { useSyncExternalStore } from "react";

let count = 0;
const listeners = new Set<() => void>();

// Tells screens that the saved data was replaced under them.
export const signalRestore = () => {
  count += 1;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

// Use as a React key: the screen remounts and reads its data again.
export default function useRestoreCount() {
  return useSyncExternalStore(subscribe, () => count);
}
