"use client";

import { useSyncExternalStore } from "react";

// True after the first render in the browser: localStorage drafts are only read then,
// so the server page and the first browser render match.
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true, // browser
    () => false, // server and the first browser render
  );
}

const noop = () => () => {};
