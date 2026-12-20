import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only after hydration. Used to safely render portals. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}